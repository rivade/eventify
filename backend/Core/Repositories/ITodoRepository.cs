using Core.Models;

namespace Core.Repositories;

public interface ITodoRepository
{
    Task<IReadOnlyList<Todo>> GetForEventAsync(int eventId, CancellationToken cancellationToken);
    Task<Todo?> GetAsync(int id, CancellationToken cancellationToken);
    Task<Todo> AddAsync(Todo todo, CancellationToken cancellationToken);
    Task SaveAsync(CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken);
}
