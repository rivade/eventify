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

        group.MapPost("/", async Task<IResult> (CreateEventRequest request, IEventService service, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Title) || !request.Date.HasValue || !request.Time.HasValue ||
                string.IsNullOrWhiteSpace(request.Description))
                return ApiMapping.Invalid("Title, date, time and description are required.");
            if (!IsValidPrice(request.Price))
                return ApiMapping.Invalid("Price must be non-negative with at most two decimal places.");

            var item = await service.CreateEventAsync(new Event
            {
                Title = request.Title.Trim(),
                Date = request.Date.Value,
                Time = request.Time.Value,
                Description = request.Description.Trim(),
                IsPrivate = request.IsPrivate,
                Price = request.Price ?? 0m
            }, ct);
            return TypedResults.Created($"/api/events/{item.Id}", item.ToResponse());
        }).WithSummary("Create an event")
          .Produces<EventResponse>(StatusCodes.Status201Created).ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPatch("/{id:int}", async Task<IResult> (
            int id, UpdateEventRequest request, IEventService service, CancellationToken ct) =>
        {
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
          .Produces<EventResponse>().ProducesProblem(StatusCodes.Status400BadRequest).Produces(StatusCodes.Status404NotFound);

        group.MapDelete("/{id:int}", async Task<IResult> (int id, IEventService service, CancellationToken ct) =>
            await service.DeleteEventAsync(id, ct) ? TypedResults.NoContent() : TypedResults.NotFound())
            .WithSummary("Delete an event and its todos and attendee links")
            .Produces(StatusCodes.Status204NoContent).Produces(StatusCodes.Status404NotFound);
    }

    private static bool IsValidPrice(decimal? price) =>
        !price.HasValue || (price.Value >= 0m && decimal.Round(price.Value, 2) == price.Value);
}
