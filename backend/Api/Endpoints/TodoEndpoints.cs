using System.Security.Claims;
using Api.Contracts;
using Core.Models;
using Core.Services;
using Microsoft.EntityFrameworkCore;

namespace Api.Endpoints;

public static class TodoEndpoints
{
    public static void MapTodoEndpoints(this WebApplication app)
    {
        app.MapGet("/api/events/{eventId:int}/todos", async Task<IResult> (
            int eventId, IEventService events, ITodoService todos, CancellationToken ct) =>
        {
            if (await events.GetEventAsync(eventId, ct) is null) return TypedResults.NotFound();
            return TypedResults.Ok((await todos.GetForEventAsync(eventId, ct))
                .Select(todo => todo.ToResponse()).ToArray());
        }).WithTags("Todos").WithSummary("List todos for an event")
          .Produces<TodoResponse[]>().Produces(StatusCodes.Status404NotFound);

        app.MapPost("/api/events/{eventId:int}/todos", async Task<IResult> (
            int eventId, CreateTodoRequest request, ClaimsPrincipal user, IOrganizerService organizers,
            IEventService events, ITodoService todos, CancellationToken ct) =>
        {
            if (!await user.IsOrganizerOfAsync(eventId, organizers, ct)) return TypedResults.Forbid();
            if (!ApiMapping.IsValidTodo(request.Title, request.Description))
                return ApiMapping.Invalid("Title and description are required.");
            if (await events.GetEventAsync(eventId, ct) is null) return TypedResults.NotFound();

            try
            {
                var todo = await todos.CreateAsync(new Todo
                {
                    EventID = eventId,
                    Title = request.Title.Trim(),
                    Description = request.Description.Trim(),
                    IsDone = request.IsDone
                }, ct);
                return TypedResults.Created($"/api/todos/{todo.Id}", todo.ToResponse());
            }
            catch (DbUpdateException ex) when (ex.IsForeignKeyViolation())
            {
                return TypedResults.NotFound();
            }
        }).WithTags("Todos").WithSummary("Create a todo for an event")
          .RequireAuthorization()
          .Produces<TodoResponse>(StatusCodes.Status201Created).ProducesProblem(StatusCodes.Status400BadRequest)
          .Produces(StatusCodes.Status404NotFound).Produces(StatusCodes.Status403Forbidden);

        app.MapPatch("/api/todos/{id:int}", async Task<IResult> (
            int id, UpdateTodoRequest request, ClaimsPrincipal user, IOrganizerService organizers,
            ITodoService service, CancellationToken ct) =>
        {
            if ((request.Title is not null && string.IsNullOrWhiteSpace(request.Title)) ||
                (request.Description is not null && string.IsNullOrWhiteSpace(request.Description)))
                return ApiMapping.Invalid("Title and description cannot be empty.");

            var todo = await service.GetAsync(id, ct);
            if (todo is null) return TypedResults.NotFound();
            if (!await user.IsOrganizerOfAsync(todo.EventID, organizers, ct)) return TypedResults.Forbid();
            if (request.Title is not null) todo.Title = request.Title.Trim();
            if (request.Description is not null) todo.Description = request.Description.Trim();
            if (request.IsDone.HasValue) todo.IsDone = request.IsDone.Value;
            await service.SaveAsync(ct);
            return TypedResults.Ok(todo.ToResponse());
        }).WithTags("Todos").WithSummary("Update selected todo fields")
          .RequireAuthorization()
          .Produces<TodoResponse>().ProducesProblem(StatusCodes.Status400BadRequest).Produces(StatusCodes.Status404NotFound)
          .Produces(StatusCodes.Status403Forbidden);

        app.MapDelete("/api/todos/{id:int}", async Task<IResult> (
            int id, ClaimsPrincipal user, IOrganizerService organizers, ITodoService service, CancellationToken ct) =>
        {
            var todo = await service.GetAsync(id, ct);
            if (todo is null) return TypedResults.NotFound();
            if (!await user.IsOrganizerOfAsync(todo.EventID, organizers, ct)) return TypedResults.Forbid();
            return await service.DeleteAsync(id, ct) ? TypedResults.NoContent() : TypedResults.NotFound();
        }).WithTags("Todos").WithSummary("Delete a todo")
          .RequireAuthorization()
          .Produces(StatusCodes.Status204NoContent).Produces(StatusCodes.Status404NotFound)
          .Produces(StatusCodes.Status403Forbidden);
    }
}
