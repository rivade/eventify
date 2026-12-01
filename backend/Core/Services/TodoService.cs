using Core.Models;
using Core.Repositories;

namespace Core.Services;

public sealed class TodoService(ITodoRepository repository) : ITodoService
{
    public Task<IReadOnlyList<Todo>> GetForEventAsync(int eventId, CancellationToken cancellationToken) =>
        repository.GetForEventAsync(eventId, cancellationToken);

    public Task<Todo?> GetAsync(int id, CancellationToken cancellationToken) =>
        repository.GetAsync(id, cancellationToken);

    public Task<Todo> CreateAsync(Todo todo, CancellationToken cancellationToken) =>
        repository.AddAsync(todo, cancellationToken);

    public Task SaveAsync(CancellationToken cancellationToken) => repository.SaveAsync(cancellationToken);

    public Task<bool> DeleteAsync(int id, CancellationToken cancellationToken) =>
        repository.DeleteAsync(id, cancellationToken);
}
