using Core.Data;
using Core.Models;
using Microsoft.EntityFrameworkCore;

namespace Core.Repositories;

public sealed class SqliteTodoRepository(EventifyDbContext db) : ITodoRepository
{
    public async Task<IReadOnlyList<Todo>> GetForEventAsync(int eventId, CancellationToken cancellationToken) =>
        await db.Todos.AsNoTracking().Where(todo => todo.EventID == eventId)
            .OrderBy(todo => todo.Id).ToListAsync(cancellationToken);

    public Task<Todo?> GetAsync(int id, CancellationToken cancellationToken) =>
        db.Todos.SingleOrDefaultAsync(todo => todo.Id == id, cancellationToken);

    public async Task<Todo> AddAsync(Todo todo, CancellationToken cancellationToken)
    {
        db.Todos.Add(todo);
        await db.SaveChangesAsync(cancellationToken);
        return todo;
    }

    public Task SaveAsync(CancellationToken cancellationToken) => db.SaveChangesAsync(cancellationToken);

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var todo = await GetAsync(id, cancellationToken);
        if (todo is null) return false;
        db.Todos.Remove(todo);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }
}
