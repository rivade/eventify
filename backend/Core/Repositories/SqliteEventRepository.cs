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

        // Get all person IDs associated with this event through InterestedPeople
        var interestedPersonIds = await dbContext.InterestedPeople
            .Where(ip => ip.EventID == id)
            .Select(ip => ip.PersonID)
            .ToListAsync(cancellationToken);

        // Get all person IDs associated with this event through MemberPeople
        var memberPersonIds = await dbContext.MemberPeople
            .Where(mp => mp.EventID == id)
            .Select(mp => mp.PersonID)
            .ToListAsync(cancellationToken);

        // Combine both lists and remove duplicates
        var allPersonIds = interestedPersonIds.Union(memberPersonIds).ToList();

        // Remove the event (cascade delete will remove todos, organizers, interested people, and members)
        dbContext.Events.Remove(eventItem);
        await dbContext.SaveChangesAsync(cancellationToken);

        // Now delete the orphaned people records
        if (allPersonIds.Count > 0)
        {
            var peoplesToDelete = await dbContext.People
                .Where(p => allPersonIds.Contains(p.Id))
                .ToListAsync(cancellationToken);

            dbContext.People.RemoveRange(peoplesToDelete);
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        return true;
    }
}
