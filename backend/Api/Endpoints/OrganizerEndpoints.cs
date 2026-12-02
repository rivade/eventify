using Api.Contracts;
using Core.Services;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;

namespace Api.Endpoints;

public static class OrganizerEndpoints
{
    public static void MapOrganizerEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/organizers").WithTags("Organizers");

        group.MapGet("/", async Task<IResult> (
            string? userId, IOrganizerService service, CancellationToken ct) =>
        {
            if (!IsValidUserId(userId)) return ApiMapping.Invalid("A userId is required.");
            var eventIds = await service.GetEventIdsByUserAsync(userId, ct);
            return TypedResults.Ok(eventIds);
        }).WithSummary("List event IDs organized by a user")
          .Produces<int[]>().ProducesProblem(StatusCodes.Status400BadRequest);

        app.MapGet("/api/events/{eventId:int}/organizers", async Task<IResult> (
            int eventId, IEventService events, IOrganizerService service, CancellationToken ct) =>
        {
            if (await events.GetEventAsync(eventId, ct) is null) return TypedResults.NotFound();
            var userIds = await service.GetUserIdsByEventAsync(eventId, ct);
            return TypedResults.Ok(userIds);
        }).WithTags("Organizers").WithSummary("List organizer user IDs for an event")
          .Produces<string[]>().Produces(StatusCodes.Status404NotFound);

        group.MapPost("/", async Task<IResult> (
            CreateOrganizerRequest request, IOrganizerService service, CancellationToken ct) =>
        {
            var userId = request.UserId;
            if (!IsValidUserId(userId)) return ApiMapping.Invalid("A userId is required.");
            if (request.EventId <= 0) return ApiMapping.Invalid("A positive eventId is required.");

            try
            {
                var organizer = await service.AddAsync(userId, request.EventId, ct);
                var location = $"/api/organizers/{organizer.EventId}?userId={Uri.EscapeDataString(organizer.UserId)}";
                return TypedResults.Created(location, organizer.ToResponse());
            }
            catch (DbUpdateException ex) when (ex.IsUniqueViolation())
            {
                return TypedResults.Problem(statusCode: StatusCodes.Status409Conflict,
                    detail: "The user is already an organizer for this event.");
            }
            catch (DbUpdateException ex) when (ex.IsForeignKeyViolation())
            {
                return TypedResults.NotFound();
            }
        }).WithSummary("Add an organizer to an event")
          .Produces<OrganizerResponse>(StatusCodes.Status201Created)
          .ProducesProblem(StatusCodes.Status400BadRequest).Produces(StatusCodes.Status404NotFound)
          .ProducesProblem(StatusCodes.Status409Conflict);

        group.MapDelete("/{eventId:int}", async Task<IResult> (
            int eventId, string? userId, IOrganizerService service, CancellationToken ct) =>
        {
            if (!IsValidUserId(userId)) return ApiMapping.Invalid("A userId is required.");
            return await service.DeleteAsync(eventId, userId, ct)
                ? TypedResults.NoContent() : TypedResults.NotFound();
        }).WithSummary("Remove an organizer from an event")
          .Produces(StatusCodes.Status204NoContent).ProducesProblem(StatusCodes.Status400BadRequest)
          .Produces(StatusCodes.Status404NotFound);
    }

    private static bool IsValidUserId([NotNullWhen(true)] string? userId) =>
        !string.IsNullOrWhiteSpace(userId) && userId == userId.Trim();
}
