using Core.Models;
using Core.Repositories;

namespace Core.Services;

public sealed class OrganizerService(IOrganizerRepository repository) : IOrganizerService
{
    public Task<IReadOnlyList<string>> GetUserIdsByEventAsync(int eventId, CancellationToken cancellationToken) =>
        repository.GetUserIdsByEventAsync(eventId, cancellationToken);

    public Task<IReadOnlyList<int>> GetEventIdsByUserAsync(string userId, CancellationToken cancellationToken) =>
        repository.GetEventIdsByUserAsync(userId, cancellationToken);

    public Task<Organizer> AddAsync(string userId, int eventId, CancellationToken cancellationToken) =>
        repository.AddAsync(new Organizer { UserId = userId, EventId = eventId }, cancellationToken);

    public Task<bool> DeleteAsync(int eventId, string userId, CancellationToken cancellationToken) =>
        repository.DeleteAsync(eventId, userId, cancellationToken);
}
