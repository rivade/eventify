using Core.Models;
using Core.Repositories;

namespace Core.Services;

public sealed class PersonService(IPersonRepository repository) : IPersonService
{
    public Task<IReadOnlyList<Person>> GetPeopleAsync(CancellationToken cancellationToken) =>
        repository.GetAllAsync(cancellationToken);

    public Task<Person?> GetPersonAsync(int id, CancellationToken cancellationToken) =>
        repository.GetAsync(id, cancellationToken);

    public Task<Person> CreateAsync(string name, string email, CancellationToken cancellationToken) =>
        repository.AddAsync(new Person(name, email), cancellationToken);
}
