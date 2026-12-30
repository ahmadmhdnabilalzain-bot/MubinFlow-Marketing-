# Task 4: an agent for every task

The owner: "confirming that there isnt a single task that is not assigned to
a specific agent"; an irrelevant task is deleted.

`claude/w-every-task` 4c2ae234f9 (made on 26 December) listed 712 tasks, by
agent, with a tracer. Nobody has read it, and the code has changed since.

Now, on a branch from the lead's:
1. Bring that work over the present code. Read its method and say where it
   can miss a task: tasks opened in the app, scheduled ones, the steps of
   the tools, retries, alarms, a person's row, talks, tasks a manager gives.
2. The list is made by ONE command from the code, not by hand. Each task:
   name, where it starts, the one agent that does it (one of the 23), who
   checks it, where it ends. A task of code only says so, with the agent who
   answers for its result.
3. A test over the list: fails when a task has no agent, two agents, an
   agent outside the 23, or when the code opens a task the list lacks. Plant
   each of these faults once and show that the test goes red.
4. Tasks with no agent or no use: list them for the lead with your proposal
   (which agent, or delete), decide nothing about them yourself.
5. Compare with each agent's role in `org/` (roster, agents): duties no task
   carries, tasks outside the role. List both.

Keep the command quick (under a minute): it runs again on the joined version
and on main. Commit no table that names a weakness.
