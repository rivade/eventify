namespace Core.Models;

public class Todo
{
    public int Id { get; set; }
    public int EventID { get; set; }
    public string Title { get; set; }
    public string Description { get; set; }
    public bool IsDone { get; set; }
    public void ChangeIsDone() => IsDone = !IsDone;
}