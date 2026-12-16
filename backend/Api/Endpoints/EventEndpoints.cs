using System.Security.Claims;
using Api.Contracts;
using Core.Models;
using Core.Services;

namespace Api.Endpoints;

public static class EventEndpoints
{
    public static void MapEventEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/events").WithTags("Events");

        group.MapGet("/", async (IEventService service, CancellationToken ct) =>
            TypedResults.Ok((await service.GetEventsAsync(ct)).Select(item => item.ToResponse()).ToArray()))
            .WithSummary("List public events");

        group.MapGet("/{id:int}", async Task<IResult> (int id, IEventService service, CancellationToken ct) =>
        {
            var item = await service.GetEventAsync(id, ct);
            return item is null ? TypedResults.NotFound() : TypedResults.Ok(item.ToResponse());
        }).WithSummary("Get an event by ID")
          .Produces<EventResponse>().Produces(StatusCodes.Status404NotFound);

        group.MapPost("/with-organizer", async Task<IResult> (
            CreateEventWithOrganizerRequest request, ClaimsPrincipal user, IEventService service, CancellationToken ct) =>
        {
            if (request.Event is null) return ApiMapping.Invalid("Event details are required.");
            var error = ValidateEvent(request.Event);
            if (error is not null) return ApiMapping.Invalid(error);
            var userId = user.GetUserId();
            if (!ApiMapping.IsValidUserId(userId)) return TypedResults.Unauthorized();
            if (request.Todos is null) return ApiMapping.Invalid("A todos list is required.");

            var todos = new List<Todo>();
            foreach (var todo in request.Todos)
            {
                if (todo is null || !ApiMapping.IsValidTodo(todo.Title, todo.Description))
                    return ApiMapping.Invalid("Each todo needs a title and description.");
                todos.Add(new Todo
                {
                    Title = todo.Title.Trim(),
                    Description = todo.Description.Trim(),
                    IsDone = todo.IsDone
                });
            }

            var item = await service.CreateWithOrganizerAndTodosAsync(ToEvent(request.Event), userId, todos, ct);
            return TypedResults.Created($"/api/events/{item.Id}", item.ToResponse());
        }).WithSummary("Create an event with its organizer and todos")
          .WithDescription("Creates the event, organizer link and todos in one database transaction. The organizer is the authenticated user.")
          .RequireAuthorization()
          .Produces<EventResponse>(StatusCodes.Status201Created).ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPatch("/{id:int}", async Task<IResult> (
            int id, UpdateEventRequest request, ClaimsPrincipal user, IOrganizerService organizers,
            IEventService service, CancellationToken ct) =>
        {
            if (!await user.IsOrganizerOfAsync(id, organizers, ct)) return TypedResults.Forbid();

            if ((request.Title is not null && string.IsNullOrWhiteSpace(request.Title)) ||
                (request.Description is not null && string.IsNullOrWhiteSpace(request.Description)))
                return ApiMapping.Invalid("Title and description cannot be empty.");
            if (!IsValidPrice(request.Price))
                return ApiMapping.Invalid("Price must be non-negative with at most two decimal places.");

            var item = await service.GetEventAsync(id, ct);
            if (item is null) return TypedResults.NotFound();

            if (request.Title is not null) item.Title = request.Title.Trim();
            if (request.Date.HasValue) item.Date = request.Date.Value;
            if (request.Time.HasValue) item.Time = request.Time.Value;
            if (request.Description is not null) item.Description = request.Description.Trim();
            if (request.IsPrivate.HasValue) item.IsPrivate = request.IsPrivate.Value;
            if (request.Price.HasValue) item.Price = request.Price.Value;
            await service.SaveAsync(ct);
            return TypedResults.Ok(item.ToResponse());
        }).WithSummary("Update selected event fields")
          .RequireAuthorization()
          .Produces<EventResponse>().ProducesProblem(StatusCodes.Status400BadRequest).Produces(StatusCodes.Status404NotFound)
          .Produces(StatusCodes.Status403Forbidden);

        group.MapDelete("/{id:int}", async Task<IResult> (
            int id, ClaimsPrincipal user, IOrganizerService organizers, IEventService service, CancellationToken ct) =>
        {
            if (!await user.IsOrganizerOfAsync(id, organizers, ct)) return TypedResults.Forbid();
            return await service.DeleteEventAsync(id, ct) ? TypedResults.NoContent() : TypedResults.NotFound();
        }).WithSummary("Delete an event and its todos and attendee links")
          .RequireAuthorization()
          .Produces(StatusCodes.Status204NoContent).Produces(StatusCodes.Status404NotFound)
          .Produces(StatusCodes.Status403Forbidden);
    }

    private static bool IsValidPrice(decimal? price) =>
        !price.HasValue || (price.Value >= 0m && decimal.Round(price.Value, 2) == price.Value);

    private static string? ValidateEvent(CreateEventRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Title) || !request.Date.HasValue || !request.Time.HasValue ||
            string.IsNullOrWhiteSpace(request.Description))
            return "Title, date, time and description are required.";
        return IsValidPrice(request.Price) ? null : "Price must be non-negative with at most two decimal places.";
    }

    private static Event ToEvent(CreateEventRequest request) => new()
    {
        Title = request.Title!.Trim(),
        Date = request.Date!.Value,
        Time = request.Time!.Value,
        Description = request.Description!.Trim(),
        IsPrivate = request.IsPrivate,
        Price = request.Price ?? 0m
    };
}
