namespace tgl.Game;

public static class HelloWorldRules
{
    public static HelloWorldState CreateInitialState(int bestScore = 0) =>
        new(Started: false, Finished: false, Score: 0, BestScore: Math.Max(0, bestScore));

    public static HelloWorldState SetBestScore(HelloWorldState state, int bestScore) =>
        state with { BestScore = Math.Max(state.BestScore, Math.Max(0, bestScore)) };

    public static HelloWorldState Start(HelloWorldState state) =>
        state with { Started = true, Finished = false, Score = 0 };

    public static HelloWorldState Complete(HelloWorldState state)
    {
        if (!state.Started || state.Finished)
        {
            return state;
        }

        const int completedGreetingScore = 1;
        return state with
        {
            Finished = true,
            Score = completedGreetingScore,
            BestScore = Math.Max(state.BestScore, completedGreetingScore)
        };
    }
}
