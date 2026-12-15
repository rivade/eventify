using Core.Models;

namespace Core.Repositories;

public interface IPersonRepository
{
    Task<Person?> GetAsync(int id, CancellationToken cancellationToken);
    Task<Person?> GetByEmailAsync(string email, CancellationToken cancellationToken);
    Task<Person> AddAsync(Person person, CancellationToken cancellationToken);
}
