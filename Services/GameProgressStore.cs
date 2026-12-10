using Microsoft.JSInterop;

namespace tgl.Services;

public sealed class GameProgressStore(IJSRuntime js)
{
    private const string HighScoreKey = "tgl:hello-world:high-score";

    public async ValueTask<int> GetBestScoreAsync()
    {
        var savedScore = await js.InvokeAsync<string?>("localStorage.getItem", HighScoreKey);
        return int.TryParse(savedScore, out var bestScore) ? Math.Max(0, bestScore) : 0;
    }

    public ValueTask SaveBestScoreAsync(int score) =>
        js.InvokeVoidAsync("localStorage.setItem", HighScoreKey, Math.Max(0, score).ToString());
}
