# Decisions

The choices behind BaseLine, and the reasons for them.

## Estimates instead of exact amounts

Every entry is an estimate, and the app says so by showing a likely range. Asking for grams would be more precise, but few people keep that up. When an estimate looks off, the entry can be opened and the right number typed in.

## Unanswered days stay unanswered

"Missed" has to be chosen, for a day that was meant for training. A day nobody logged stays open and can be answered later.

<img src="images/training.png" width="440" alt="The Training calendar for December: 8 sessions, 2 missed, 1 not answered. Days 2 and 18 are red for missed, and day 16 is an empty dashed circle for not answered.">

The 2nd and the 18th were missed, so they are red. The 16th was never answered, so it stays an empty circle.

Today asks about one such day at most, and only from the past week. Older ones become a single link to the Training page. Two rows of the same buttons looked like a mistake, and made it easy to answer for the wrong day.

## Eating too little never counts as a good day

When losing weight, a day far under the goal is not green, and Claude is told never to suggest skipping meals. The goal also rises again if weight falls too fast.

## A new goal only counts from that week on

This goes for the calorie goal, the training goal and the plan. Earlier weeks are still judged by the goal that applied then.

## What the colors mean

Green is good or a goal reached, yellow is in between, and red is low or missed. Goal lines, rings and labels back them up.

A change for the better is green and a change for the worse is red, always with an arrow, a sign or a word next to it. The main figure in a headline is white between gray words, so color is left for changes and graphs.

Yellow also marks today, but only for what can still change before the day ends, such as food and protein. A night is final once it is in, so on the HRV and resting HR graphs it is green, red or white by how it compares with the usual range.

## Each device keeps its own words

Recovery, readiness and energy are different scores with different levels, so none is renamed to fit another. An Apple Watch has no such score, so the app leaves it out.

## No pep talk

The recaps say when there is too little data. A finding has to point to something you can change. "Days with a big meal had more calories" was dropped, because it is always true.

## The app works out the insights

A language model left to write numbers gets some wrong, and picks a different insight each time. So the app compares the days itself, in a fixed order of topics, and shows less when the log has nothing clear to say. Claude estimates foods and suggests a few.

## Food goes by weeks, sleep by the last seven nights

Food weeks run Monday to Sunday, so the Week page, the recap and the calorie goal all talk about the same days. Sleep uses the last seven nights instead, because on a Monday "this week" would be a single night.

## Only habits are offered for saving

Asking after every entry would turn a shortcut into one more thing to dismiss. A meal is offered once it was logged four times in 30 days, and never again after a no.
