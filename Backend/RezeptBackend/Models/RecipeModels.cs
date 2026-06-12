namespace RezeptBackend.Models;

public record MenuRequest(List<string> Ingredients);

public record RecipeResult(
    string Id,
    string Title,
    string Description,
    string Time,
    string Difficulty,
    string Emoji,
    List<string> Ingredients,
    List<string> Steps
);

public record MenuResponse(List<RecipeResult> Recipes);

// Internal models for deserializing Claude's JSON output
internal record ClaudeMenuResponse(List<ClaudeRecipe> Recipes);
internal record ClaudeRecipe(
    string Title,
    string Description,
    string Time,
    string Difficulty,
    string Emoji,
    List<string> Ingredients,
    List<string> Steps
);
