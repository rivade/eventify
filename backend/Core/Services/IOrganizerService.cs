using Core.Models;

namespace Core.Services;

public interface IOrganizerService
{
    Task<IReadOnlyList<string>> GetUserIdsByEventAsync(int eventId, CancellationToken cancellationToken);
    Task<IReadOnlyList<int>> GetEventIdsByUserAsync(string userId, CancellationToken cancellationToken);
    Task<Organizer> AddAsync(string userId, int eventId, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int eventId, string userId, CancellationToken cancellationToken);
}
