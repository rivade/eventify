using Microsoft.EntityFrameworkCore;
using Core.Models;

namespace Core.Data;

public class EventifyDbContext(DbContextOptions<EventifyDbContext> options) : DbContext(options)
{
    public DbSet<Event> Events => Set<Event>();
    public DbSet<Person> People => Set<Person>();
    public DbSet<Todo> Todos => Set<Todo>();
    public DbSet<InterestedPerson> InterestedPeople => Set<InterestedPerson>();
    public DbSet<MemberPerson> MemberPeople => Set<MemberPerson>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Todo>()
            .HasOne<Event>()
            .WithMany()
            .HasForeignKey(todo => todo.EventID);

        modelBuilder.Entity<InterestedPerson>(entity =>
        {
            entity.HasKey(link => new { link.PersonID, link.EventID });
            entity.HasOne<Person>().WithMany().HasForeignKey(link => link.PersonID);
            entity.HasOne<Event>().WithMany().HasForeignKey(link => link.EventID);
        });

        modelBuilder.Entity<MemberPerson>(entity =>
        {
            entity.HasKey(link => new { link.PersonID, link.EventID });
            entity.HasOne<Person>().WithMany().HasForeignKey(link => link.PersonID);
            entity.HasOne<Event>().WithMany().HasForeignKey(link => link.EventID);
        });
    }
}
