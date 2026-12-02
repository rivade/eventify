using Core.Models;

namespace Core.Repositories;

public interface IOrganizerRepository
{
    Task<IReadOnlyList<string>> GetUserIdsByEventAsync(int eventId, CancellationToken cancellationToken);
    Task<IReadOnlyList<int>> GetEventIdsByUserAsync(string userId, CancellationToken cancellationToken);
    Task<Organizer> AddAsync(Organizer organizer, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int eventId, string userId, CancellationToken cancellationToken);
}
