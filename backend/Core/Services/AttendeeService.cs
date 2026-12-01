using Core.Models;
using Core.Repositories;

namespace Core.Services;

public sealed class AttendeeService(IAttendeeRepository repository) : IAttendeeService
{
    public Task<IReadOnlyList<Person>> GetMembersAsync(int eventId, CancellationToken cancellationToken) =>
        repository.GetMembersAsync(eventId, cancellationToken);

    public Task<IReadOnlyList<Person>> GetInterestedAsync(int eventId, CancellationToken cancellationToken) =>
        repository.GetInterestedAsync(eventId, cancellationToken);

    public Task<bool> ContainsAsync(int eventId, int personId, bool member, CancellationToken cancellationToken) =>
        repository.ContainsAsync(eventId, personId, member, cancellationToken);

    public Task AddAsync(int eventId, int personId, bool member, CancellationToken cancellationToken) =>
        repository.AddAsync(eventId, personId, member, cancellationToken);

    public Task<bool> RemoveAsync(int eventId, int personId, bool member, CancellationToken cancellationToken) =>
        repository.RemoveAsync(eventId, personId, member, cancellationToken);
}
