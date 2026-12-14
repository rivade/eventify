using Core.Data;
using Core.Models;
using Microsoft.EntityFrameworkCore;

namespace Core.Repositories;

public sealed class SqlitePersonRepository(EventifyDbContext db) : IPersonRepository
{
    public async Task<IReadOnlyList<Person>> GetAllAsync(CancellationToken cancellationToken) =>
        await db.People.AsNoTracking().OrderBy(person => person.Id).ToListAsync(cancellationToken);

    public Task<Person?> GetAsync(int id, CancellationToken cancellationToken) =>
        db.People.AsNoTracking().SingleOrDefaultAsync(person => person.Id == id, cancellationToken);

    public Task<Person?> GetByEmailAsync(string email, CancellationToken cancellationToken)
    {
        var normalized = email.ToLower();
        return db.People.AsNoTracking()
            .OrderBy(person => person.Id)
            .FirstOrDefaultAsync(person => person.Email.ToLower() == normalized, cancellationToken);
    }

    public async Task<Person> AddAsync(Person person, CancellationToken cancellationToken)
    {
        db.People.Add(person);
        await db.SaveChangesAsync(cancellationToken);
        return person;
    }
}
