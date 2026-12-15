using System.Security.Claims;
using Core.Services;

namespace Api.Endpoints;

internal static class AuthExtensions
{
    public static string? GetUserId(this ClaimsPrincipal user) => user.FindFirstValue("sub");

    public static async Task<bool> IsOrganizerOfAsync(
        this ClaimsPrincipal user, int eventId, IOrganizerService organizers, CancellationToken cancellationToken)
    {
        var userId = user.GetUserId();
        if (string.IsNullOrEmpty(userId)) return false;
        return (await organizers.GetUserIdsByEventAsync(eventId, cancellationToken)).Contains(userId);
    }
}
