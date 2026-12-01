using Core.Models;

namespace Core.Services;

public interface IPersonService
{
    Task<IReadOnlyList<Person>> GetPeopleAsync(CancellationToken cancellationToken);
    Task<Person?> GetPersonAsync(int id, CancellationToken cancellationToken);
    Task<Person> CreateAsync(string name, string email, CancellationToken cancellationToken);
}
