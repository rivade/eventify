using Api.Contracts;
using Core.Services;

namespace Api.Endpoints;

public static class PersonEndpoints
{
    public static void MapPersonEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/people").WithTags("People");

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
