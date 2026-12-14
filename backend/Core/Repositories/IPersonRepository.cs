using Core.Models;

namespace Core.Repositories;

public interface IPersonRepository
{
    Task<IReadOnlyList<Person>> GetAllAsync(CancellationToken cancellationToken);
    Task<Person?> GetAsync(int id, CancellationToken cancellationToken);
    Task<Person?> GetByEmailAsync(string email, CancellationToken cancellationToken);
    Task<Person> AddAsync(Person person, CancellationToken cancellationToken);
}
