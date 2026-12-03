using Core.Models;

namespace Core.Services;

public interface IEventService
{
    Task<IReadOnlyList<Event>> GetEventsAsync(CancellationToken cancellationToken);
    Task<Event?> GetEventAsync(int id, CancellationToken cancellationToken);
    Task<Event> CreateEventAsync(Event eventItem, CancellationToken cancellationToken);
    Task<Event> CreateWithOrganizerAndTodosAsync(
        Event eventItem, string userId, IReadOnlyList<Todo> todos, CancellationToken cancellationToken);
    Task SaveAsync(CancellationToken cancellationToken);
    Task<bool> DeleteEventAsync(int id, CancellationToken cancellationToken);
}
