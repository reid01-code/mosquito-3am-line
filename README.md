# mosquito-3am-line

A single validated line in the mosquito's voice, 100 characters or fewer, naming the time, a place in the room, and where on the body it bit — no explanation, no second line. The program checks the line's length, shape, required details, and joke-beat order, writes it to `entry.txt`, reads it back, and prints it.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

This prints the line to stdout and writes the same line to `./out/entry.txt`.
