# Decisions

The choices behind BaseLine, and the reasons for them.

## Estimates instead of exact amounts

Every entry is an estimate, and the app says so by showing a likely range. Asking for grams would be more precise, but few people keep that up. When an estimate looks off, the entry can be opened and the right number typed in.

## Unanswered days stay unanswered

"Missed" has to be chosen, for a day that was meant for training. A day nobody logged stays open and can be answered later.

## Eating too little never counts as a good day

When losing weight, a day far under the goal is not green, and Claude is told never to suggest skipping meals. The goal also rises again if weight falls too fast.

## A new goal only counts from that week on

This goes for the calorie goal, the gym goal and the plan. Earlier weeks are still judged by the goal that applied then.

## Colors that work with red-green color blindness

The green, yellow and red were picked so they stay apart, and checked in simulations. Goal lines, rings and labels back them up.

## No pep talk

Claude is told to write recaps in plain sentences, use only the numbers in the log, and say when there is too little data.

## Only habits are offered for saving

Asking after every entry would turn a shortcut into one more thing to dismiss. A meal is offered once it was logged four times in 30 days, and never again after a no.
