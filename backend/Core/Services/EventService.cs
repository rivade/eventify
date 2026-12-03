using Core.Models;
using Core.Repositories;

namespace Core.Services;

public sealed class EventService(IEventRepository repository) : IEventService
{
    public Task<IReadOnlyList<Event>> GetEventsAsync(
        CancellationToken cancellationToken = default)
    {
        return repository.GetPublicAsync(cancellationToken);
    }

    public Task<Event?> GetEventAsync(int id, CancellationToken cancellationToken = default) =>
        repository.GetAsync(id, cancellationToken);

    public Task<Event> CreateEventAsync(
        Event eventItem,
        CancellationToken cancellationToken = default)
    {
        return repository.AddAsync(eventItem, cancellationToken);
    }

    public Task<Event> CreateWithOrganizerAndTodosAsync(
        Event eventItem, string userId, IReadOnlyList<Todo> todos, CancellationToken cancellationToken) =>
        repository.AddWithOrganizerAndTodosAsync(eventItem, userId, todos, cancellationToken);

    public Task SaveAsync(CancellationToken cancellationToken = default) =>
        repository.SaveAsync(cancellationToken);

    public Task<bool> DeleteEventAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        return repository.DeleteAsync(id, cancellationToken);
    }
}
