namespace Core.Models;

public class Event
{
    public int Id { get; set; }
    public string Title { get; set; }
    public DateOnly Date { get; set; }
    public TimeOnly Time { get; set; }
    public decimal Price { get; set; }
    public string Description { get; set; }
    public bool IsPrivate { get; set; }
} 