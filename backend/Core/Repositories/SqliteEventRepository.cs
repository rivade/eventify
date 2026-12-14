using Core.Data;
using Core.Models;
using Microsoft.EntityFrameworkCore;

namespace Core.Repositories;

public class SqliteEventRepository(EventifyDbContext dbContext) : IEventRepository
{
    public async Task<IReadOnlyList<Event>> GetPublicAsync(
        CancellationToken cancellationToken = default)
    {
        return await dbContext.Events
            .AsNoTracking()
            .Where(eventItem => !eventItem.IsPrivate)
            .OrderBy(eventItem => eventItem.Id)
            .ToListAsync(cancellationToken);
    }

    public Task<Event?> GetAsync(int id, CancellationToken cancellationToken = default) =>
        dbContext.Events.SingleOrDefaultAsync(item => item.Id == id, cancellationToken);

    public async Task<Event> AddAsync(
        Event eventItem,
        CancellationToken cancellationToken = default)
    {
        await dbContext.Events.AddAsync(eventItem, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
        return eventItem;
    }

    public async Task<Event> AddWithOrganizerAndTodosAsync(
        Event eventItem, string userId, IReadOnlyList<Todo> todos, CancellationToken cancellationToken = default)
    {
        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        dbContext.Events.Add(eventItem);
        await dbContext.SaveChangesAsync(cancellationToken);

        dbContext.Organizers.Add(new Organizer { UserId = userId, EventId = eventItem.Id });
        foreach (var todo in todos)
        {
            todo.EventID = eventItem.Id;
        }
        dbContext.Todos.AddRange(todos);
        await dbContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return eventItem;
    }

    public Task SaveAsync(CancellationToken cancellationToken = default) =>
        dbContext.SaveChangesAsync(cancellationToken);

    public async Task<bool> DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var eventItem = await dbContext.Events
            .SingleOrDefaultAsync(item => item.Id == id, cancellationToken);

        if (eventItem is null)
        {
            return false;
        }

        var personIds = await dbContext.InterestedPeople
            .Where(link => link.EventID == id)
            .Select(link => link.PersonID)
            .Union(dbContext.MemberPeople
                .Where(link => link.EventID == id)
                .Select(link => link.PersonID))
            .ToListAsync(cancellationToken);

        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);

        dbContext.Events.Remove(eventItem);
        await dbContext.SaveChangesAsync(cancellationToken);

        var orphans = await dbContext.People
            .Where(person => personIds.Contains(person.Id)
                && !dbContext.InterestedPeople.Any(link => link.PersonID == person.Id)
                && !dbContext.MemberPeople.Any(link => link.PersonID == person.Id))
            .ToListAsync(cancellationToken);

        if (orphans.Count > 0)
        {
            dbContext.People.RemoveRange(orphans);
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        await transaction.CommitAsync(cancellationToken);
        return true;
    }
}
