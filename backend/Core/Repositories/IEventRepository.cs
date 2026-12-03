using Core.Models;

namespace Core.Repositories;

public interface IEventRepository
{
    Task<IReadOnlyList<Event>> GetPublicAsync(CancellationToken cancellationToken = default);
    Task<Event?> GetAsync(int id, CancellationToken cancellationToken = default);
    Task<Event> AddAsync(Event eventItem, CancellationToken cancellationToken = default);
    Task<Event> AddWithOrganizerAndTodosAsync(
        Event eventItem, string userId, IReadOnlyList<Todo> todos, CancellationToken cancellationToken = default);
    Task SaveAsync(CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
