#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
export PATH="$PWD/.sandbox/bin:$PATH"
export LIMA_HOME="$PWD/.sandbox/vm"
export DOCKER_HOST="unix://$LIMA_HOME/dryrun/sock/docker.sock"
case "$1" in
 stop) exec limactl stop dryrun ;;
 start)
   if [ -f "$LIMA_HOME/dryrun/lima.yaml" ]; then
     limactl start --tty=false dryrun
   else
     limactl start --tty=false ./sandbox/dryrun.yaml
   fi
   for attempt in $(seq 1 30); do
     if docker info >/dev/null 2>&1; then break; fi
     sleep 2
   done
   docker image inspect dryrun-lessons:1 >/dev/null 2>&1 || docker build -t dryrun-lessons:1 sandbox
   ;;
 *) echo "Use start or stop" >&2; exit 1 ;;
esac
