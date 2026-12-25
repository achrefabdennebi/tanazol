// Package countdown holds the timer logic, independent of the UI.
package countdown

import (
	"errors"
	"math"
	"sync"
	"time"
)

type Status string

const (
	Idle     Status = "idle"
	Running  Status = "running"
	Paused   Status = "paused"
	Finished Status = "finished"
)

// MaxHours is the longest duration the user can set.
const MaxHours = 99.0

type State struct {
	Status           Status `json:"status"`
	RemainingSeconds int    `json:"remainingSeconds"`
	TotalSeconds     int    `json:"totalSeconds"` // duration set at Start, 0 when idle
}

type Countdown struct {
	mu        sync.Mutex
	now       func() time.Time
	status    Status
	deadline  time.Time
	remaining time.Duration
	total     time.Duration
}

func New() *Countdown {
	// Round(0) drops the monotonic reading, so time spent with the
	// computer asleep still counts against the deadline.
	return NewWithClock(func() time.Time { return time.Now().Round(0) })
}

func NewWithClock(now func() time.Time) *Countdown {
	return &Countdown{now: now, status: Idle}
}

func (c *Countdown) Start(hours float64) error {
	if math.IsNaN(hours) || hours <= 0 || hours > MaxHours {
		return errors.New("duration must be more than 0 and at most 99 hours")
	}
	d := time.Duration(hours * float64(time.Hour))
	if d < time.Second {
		return errors.New("duration must be at least one second")
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	c.deadline = c.now().Add(d)
	c.total = d
	c.status = Running
	return nil
}

func (c *Countdown) Pause() {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.status != Running {
		return
	}
	left := c.deadline.Sub(c.now())
	if left <= 0 {
		return // already due: let the next Tick report it
	}
	c.remaining = left
	c.status = Paused
}

func (c *Countdown) Resume() {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.status != Paused {
		return
	}
	c.deadline = c.now().Add(c.remaining)
	c.status = Running
}

func (c *Countdown) Reset() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.status = Idle
	c.remaining = 0
	c.total = 0
}

// Tick returns the current state. justFinished is true exactly once,
// when a running countdown reaches zero.
func (c *Countdown) Tick() (state State, justFinished bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	var left time.Duration
	switch c.status {
	case Running:
		left = c.deadline.Sub(c.now())
		if left <= 0 {
			left = 0
			c.status = Finished
			justFinished = true
		}
	case Paused:
		left = c.remaining
	}
	return State{
		Status:           c.status,
		RemainingSeconds: int(math.Ceil(left.Seconds())),
		TotalSeconds:     int(math.Ceil(c.total.Seconds())),
	}, justFinished
}
