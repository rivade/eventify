namespace Core.Models;

public class Person
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public Person(string name, string email)
    {
        if (string.IsNullOrEmpty(name)) throw new ArgumentException("Name is required");
        if (string.IsNullOrEmpty(email)) throw new ArgumentException("Email is required");
        if (!email.Contains("@")) throw new ArgumentException("Email is invalid");
        Name = name;
        Email = email;
    }
}
