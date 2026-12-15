using Core.Data;
using Core.Models;
using Microsoft.EntityFrameworkCore;

namespace Core.Repositories;

public sealed class SqliteAttendeeRepository(EventifyDbContext db) : IAttendeeRepository
{
    public async Task<IReadOnlyList<Person>> GetMembersAsync(int eventId, CancellationToken cancellationToken) =>
        await (from link in db.MemberPeople.AsNoTracking()
               join person in db.People.AsNoTracking() on link.PersonID equals person.Id
               where link.EventID == eventId
               orderby person.Id
               select person).ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Person>> GetInterestedAsync(int eventId, CancellationToken cancellationToken) =>
        await (from link in db.InterestedPeople.AsNoTracking()
               join person in db.People.AsNoTracking() on link.PersonID equals person.Id
               where link.EventID == eventId
               orderby person.Id
               select person).ToListAsync(cancellationToken);

    public Task<bool> ContainsAsync(int eventId, int personId, bool member, CancellationToken cancellationToken) =>
        member
            ? db.MemberPeople.AnyAsync(link => link.EventID == eventId && link.PersonID == personId, cancellationToken)
            : db.InterestedPeople.AnyAsync(link => link.EventID == eventId && link.PersonID == personId, cancellationToken);

    public async Task AddAsync(int eventId, int personId, bool member, CancellationToken cancellationToken)
    {
        if (member)
            db.MemberPeople.Add(new MemberPerson { EventID = eventId, PersonID = personId });
        else
            db.InterestedPeople.Add(new InterestedPerson { EventID = eventId, PersonID = personId });

        await db.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> RemoveAsync(int eventId, int personId, bool member, CancellationToken cancellationToken)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        if (member)
        {
            var link = await db.MemberPeople.SingleOrDefaultAsync(
                item => item.EventID == eventId && item.PersonID == personId, cancellationToken);
            if (link is null) return false;
            db.MemberPeople.Remove(link);
        }
        else
        {
            var link = await db.InterestedPeople.SingleOrDefaultAsync(
                item => item.EventID == eventId && item.PersonID == personId, cancellationToken);
            if (link is null) return false;
            db.InterestedPeople.Remove(link);
        }

        await db.SaveChangesAsync(cancellationToken);

        var stillLinked = await db.InterestedPeople.AnyAsync(item => item.PersonID == personId, cancellationToken) ||
            await db.MemberPeople.AnyAsync(item => item.PersonID == personId, cancellationToken);
        if (!stillLinked)
        {
            var person = await db.People.SingleOrDefaultAsync(item => item.Id == personId, cancellationToken);
            if (person is not null)
            {
                db.People.Remove(person);
                await db.SaveChangesAsync(cancellationToken);
            }
        }

        await transaction.CommitAsync(cancellationToken);
        return true;
    }
}
