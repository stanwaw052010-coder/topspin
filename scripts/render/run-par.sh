#!/bin/bash
cd /home/user/topspin/scripts/render
N=${N:-3}
for i in $(seq 0 $((N-1))); do
  SHARD=$i SHARDS=$N node run.mjs > /tmp/claude-0/s/803997937044/scratchpad/render-$i.log 2>&1 &
done
wait
echo ALLDONE
