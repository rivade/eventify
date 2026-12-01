using Api.Contracts;
using Core.Services;

namespace Api.Endpoints;

public static class PersonEndpoints
{
    public static void MapPersonEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/people").WithTags("People");

        group.MapGet("/", async (IPersonService service, CancellationToken ct) =>
            TypedResults.Ok((await service.GetPeopleAsync(ct)).Select(item => item.ToResponse()).ToArray()))
            .WithSummary("List people");

        group.MapGet("/{id:int}", async Task<IResult> (int id, IPersonService service, CancellationToken ct) =>
        {
            var person = await service.GetPersonAsync(id, ct);
            return person is null ? TypedResults.NotFound() : TypedResults.Ok(person.ToResponse());
        }).WithSummary("Get a person by ID")
          .Produces<PersonResponse>().Produces(StatusCodes.Status404NotFound);

        group.MapPost("/", async Task<IResult> (CreatePersonRequest request, IPersonService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.Email) ||
                !request.Email.Contains('@'))
                return ApiMapping.Invalid("A name and an email containing @ are required.");

            var person = await service.CreateAsync(request.Name.Trim(), request.Email.Trim(), ct);
            return TypedResults.Created($"/api/people/{person.Id}", person.ToResponse());
        }).WithSummary("Create a person")
          .Produces<PersonResponse>(StatusCodes.Status201Created).ProducesProblem(StatusCodes.Status400BadRequest);
    }
}
