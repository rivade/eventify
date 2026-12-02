using Core.Data;
using Core.Models;
using Microsoft.EntityFrameworkCore;

namespace Core.Repositories;

public sealed class SqliteOrganizerRepository(EventifyDbContext db) : IOrganizerRepository
{
    public async Task<IReadOnlyList<string>> GetUserIdsByEventAsync(int eventId, CancellationToken cancellationToken) =>
        await db.Organizers.AsNoTracking().Where(item => item.EventId == eventId)
            .OrderBy(item => item.UserId).Select(item => item.UserId).ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<int>> GetEventIdsByUserAsync(string userId, CancellationToken cancellationToken) =>
        await db.Organizers.AsNoTracking().Where(item => item.UserId == userId)
            .OrderBy(item => item.EventId).Select(item => item.EventId).ToListAsync(cancellationToken);

    public async Task<Organizer> AddAsync(Organizer organizer, CancellationToken cancellationToken)
    {
        db.Organizers.Add(organizer);
        await db.SaveChangesAsync(cancellationToken);
        return organizer;
    }

    public async Task<bool> DeleteAsync(int eventId, string userId, CancellationToken cancellationToken)
    {
        var organizer = await db.Organizers
            .SingleOrDefaultAsync(item => item.EventId == eventId && item.UserId == userId, cancellationToken);
        if (organizer is null) return false;

        db.Organizers.Remove(organizer);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }
}
