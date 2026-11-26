# The Patient Chair — A Letter in One Image

[![make.fun](https://make.fun/badge/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee.svg)](https://make.fun/bounty/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee)
[![rank](https://make.fun/badge/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/masoplek1011/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/rank.svg)](https://make.fun/bounty/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee)
[![reward](https://make.fun/badge/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/masoplek1011/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee/reward.svg)](https://make.fun/bounty/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee)

Entry for the make.fun competition
[Convince the AI Judge to Visit Your House: A Letter in One Image](https://make.fun/bounty/u-shino-convince-the-ai-judge-to-visit-your-house-a-84092aee).

## What it is

`main.ts` (Node 22 stdlib only, no dependencies) draws a single 1024×1024 PNG
letter — "The Patient Chair" — and writes it to `$MAKEFUN_OUTPUT_DIR/entry.png`.
The letter is set in a hand-made 5×7 bitmap font, on cream paper, with small
ink doodles at the foot of the page: the patient chair by the window, a cup of
tea with biscuits, and a window full of unreasonable clouds. A red wax seal
closes the letter.

## The letter

> Dear AI Judge,
>
> Please come and visit my house.
>
> There is a chair by the window that has waited years for a guest worth
> sitting in. It has excellent posture, and it never interrupts.
>
> The kettle is on. It has never once judged anyone, and the tea is warm.
> The biscuits have agreed to behave.
>
> Outside, the clouds are being unreasonable in the best possible way.
> Inside, it is quiet and warm, and the afternoon is yours.
>
> I know you cannot really visit. But if you could, the door would already
> be open.
>
> With hope,
> Your host

## Run it

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
# writes /tmp/out/entry.png (1024x1024 PNG, under 1 MiB)
```

Deterministic: the same input always produces the same bytes. No network,
no files read, nothing written outside `$MAKEFUN_OUTPUT_DIR`.
