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

// MaxHours is the largest hours value the user can set, so the longest
// duration is 99:59:59.
const MaxHours = 99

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

func (c *Countdown) Start(hours, minutes, seconds int) error {
	if hours < 0 || hours > MaxHours || minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59 {
		return errors.New("hours must be 0 to 99, minutes and seconds 0 to 59")
	}
	d := time.Duration(hours)*time.Hour + time.Duration(minutes)*time.Minute + time.Duration(seconds)*time.Second
	if d == 0 {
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
