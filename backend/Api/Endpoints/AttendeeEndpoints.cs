using System.Security.Claims;
using Api.Contracts;
using Core.Services;
using Microsoft.EntityFrameworkCore;

namespace Api.Endpoints;

public static class AttendeeEndpoints
{
    public static void MapAttendeeEndpoints(this WebApplication app)
    {
        MapAttendeeGroup(app, "members", true);
        MapAttendeeGroup(app, "interested", false);
    }

    private static void MapAttendeeGroup(WebApplication app, string path, bool member)
    {
        var group = app.MapGroup($"/api/events/{{eventId:int}}/{path}").WithTags("Attendees");
        group.MapGet("/", async Task<IResult> (
            int eventId, ClaimsPrincipal user, IOrganizerService organizers, IEventService events,
            IAttendeeService attendees, CancellationToken ct) =>
        {
            if (!await user.IsOrganizerOfAsync(eventId, organizers, ct)) return TypedResults.Forbid();
            if (await events.GetEventAsync(eventId, ct) is null) return TypedResults.NotFound();
            var people = member
                ? await attendees.GetMembersAsync(eventId, ct)
                : await attendees.GetInterestedAsync(eventId, ct);
            return TypedResults.Ok(people.Select(person => person.ToResponse()).ToArray());
        }).WithSummary($"List {path} for an event")
          .RequireAuthorization()
          .Produces<PersonResponse[]>().Produces(StatusCodes.Status404NotFound)
          .Produces(StatusCodes.Status403Forbidden);

        // Anyone may register interest; only organizers may add members.
        var put = group.MapPut("/{personId:int}", async Task<IResult> (
            int eventId, int personId, ClaimsPrincipal user, IOrganizerService organizers, IEventService events,
            IPersonService people, IAttendeeService attendees, CancellationToken ct) =>
        {
            if (member && !await user.IsOrganizerOfAsync(eventId, organizers, ct)) return TypedResults.Forbid();
            if (await events.GetEventAsync(eventId, ct) is null ||
                await people.GetPersonAsync(personId, ct) is null)
                return TypedResults.NotFound();
            if (await attendees.ContainsAsync(eventId, personId, member, ct))
                return TypedResults.NoContent();

            try
            {
                await attendees.AddAsync(eventId, personId, member, ct);
                return TypedResults.NoContent();
            }
            catch (DbUpdateException ex) when (ex.IsUniqueViolation())
            {
                return TypedResults.NoContent();
            }
            catch (DbUpdateException ex) when (ex.IsForeignKeyViolation())
            {
                return TypedResults.NotFound();
            }
        }).WithSummary($"Add a person to an event's {path}")
          .Produces(StatusCodes.Status204NoContent).Produces(StatusCodes.Status404NotFound)
          .Produces(StatusCodes.Status403Forbidden);
        if (member) put.RequireAuthorization();

        group.MapDelete("/{personId:int}", async Task<IResult> (
            int eventId, int personId, ClaimsPrincipal user, IOrganizerService organizers,
            IAttendeeService attendees, CancellationToken ct) =>
        {
            if (!await user.IsOrganizerOfAsync(eventId, organizers, ct)) return TypedResults.Forbid();
            return await attendees.RemoveAsync(eventId, personId, member, ct)
                ? TypedResults.NoContent() : TypedResults.NotFound();
        }).WithSummary($"Remove a person from an event's {path}")
          .RequireAuthorization()
          .Produces(StatusCodes.Status204NoContent).Produces(StatusCodes.Status404NotFound)
          .Produces(StatusCodes.Status403Forbidden);
    }
}
