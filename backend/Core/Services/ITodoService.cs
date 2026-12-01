using Core.Models;

namespace Core.Services;

public interface ITodoService
{
    Task<IReadOnlyList<Todo>> GetForEventAsync(int eventId, CancellationToken cancellationToken);
    Task<Todo?> GetAsync(int id, CancellationToken cancellationToken);
    Task<Todo> CreateAsync(Todo todo, CancellationToken cancellationToken);
    Task SaveAsync(CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken);
}
