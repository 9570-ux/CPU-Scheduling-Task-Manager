let processes = [];
let pid = 1;

// =========================
// ADD PROCESS
// =========================
function addProcess() {

    let arrival = parseInt(document.getElementById("arrival").value);
    let burst = parseInt(document.getElementById("burst").value);
    let priority = parseInt(document.getElementById("priority").value);

    if (isNaN(arrival) || isNaN(burst) || isNaN(priority)) {
        alert("Please fill all fields!");
        return;
    }

    processes.push({
        pid: "P" + pid++,
        arrival: arrival,
        burst: burst,
        priority: priority
    });

    displayTable();

    document.getElementById("arrival").value = "";
    document.getElementById("burst").value = "";
    document.getElementById("priority").value = "";
}

// =========================
// DISPLAY TABLE
// =========================
function displayTable() {

    let table = document.getElementById("table");

    table.innerHTML = "";

    processes.forEach(p => {

        table.innerHTML += `
        <tr>
            <td>${p.pid}</td>
            <td>${p.arrival}</td>
            <td>${p.burst}</td>
            <td>${p.priority}</td>
        </tr>
        `;

    });

}

// =========================
// FCFS
// =========================
function fcfs() {

    let time = 0;

    let result = [];

    let sorted = [...processes];

    sorted.sort((a, b) => a.arrival - b.arrival);

    sorted.forEach(p => {

        if (time < p.arrival)
            time = p.arrival;

        let start = time;

        time += p.burst;

        result.push({

            ...p,

            start: start,

            completion: time,

            turnaround: time - p.arrival,

            waiting: start - p.arrival

        });

    });

    return result;

}
// =========================
// SJF (Non-Preemptive)
// =========================
function sjf() {

    let time = 0;
    let result = [];
    let remaining = [...processes];

    while (remaining.length > 0) {

        let available = remaining.filter(p => p.arrival <= time);

        if (available.length === 0) {
            time++;
            continue;
        }

        available.sort((a, b) => a.burst - b.burst);

        let p = available[0];

        let start = time;

        time += p.burst;

        result.push({

            ...p,

            start: start,

            completion: time,

            turnaround: time - p.arrival,

            waiting: start - p.arrival

        });

        remaining = remaining.filter(x => x !== p);

    }

    return result;

}

// =========================
// PRIORITY (Non-Preemptive)
// =========================
function priorityScheduling() {

    let time = 0;
    let result = [];
    let remaining = [...processes];

    while (remaining.length > 0) {

        let available = remaining.filter(p => p.arrival <= time);

        if (available.length === 0) {
            time++;
            continue;
        }

        // Smaller Priority Number = Higher Priority
        available.sort((a, b) => a.priority - b.priority);

        let p = available[0];

        let start = time;

        time += p.burst;

        result.push({

            ...p,

            start: start,

            completion: time,

            turnaround: time - p.arrival,

            waiting: start - p.arrival

        });

        remaining = remaining.filter(x => x !== p);

    }

    return result;

}

// =========================
// RUN SCHEDULER
// =========================
function run() {

    if (processes.length === 0) {

        alert("Please add at least one process!");

        return;

    }

    let algorithm = document.getElementById("algo").value;

    let result = [];

    if (algorithm === "fcfs") {

        result = fcfs();

    }

    else if (algorithm === "sjf") {

        result = sjf();

    }

    else {

        result = priorityScheduling();

    }

    showGantt(result);

    showResult(result);

}
// =========================
// GANTT CHART
// =========================
function showGantt(result) {

    const gantt = document.getElementById("gantt");

    gantt.innerHTML = "";

    result.forEach(p => {

        const block = document.createElement("div");

        block.className = "block";

        block.innerHTML = `
            <div class="time">${p.start}</div>

            <div class="process">
                ${p.pid}
            </div>

            <div class="time">${p.completion}</div>
        `;

        gantt.appendChild(block);

    });

}

// =========================
// RESULT TABLE
// =========================
function showResult(result) {

    const body = document.getElementById("resultBody");

    body.innerHTML = "";

    let totalWT = 0;

    let totalTAT = 0;

    result.forEach(p => {

        totalWT += p.waiting;

        totalTAT += p.turnaround;

        body.innerHTML += `
        <tr>

            <td>${p.pid}</td>

            <td>${p.arrival}</td>

            <td>${p.burst}</td>

            <td>${p.start}</td>

            <td>${p.completion}</td>

            <td>${p.turnaround}</td>

            <td>${p.waiting}</td>

        </tr>
        `;

    });

    document.getElementById("result").innerHTML = `

        <h3>Performance Analysis</h3>

        <p><b>Average Waiting Time :</b>
        ${(totalWT / result.length).toFixed(2)}</p>

        <p><b>Average Turnaround Time :</b>
        ${(totalTAT / result.length).toFixed(2)}</p>

    `;
    drawCharts(result);

}
// =========================
// CHART.JS VARIABLES
// =========================

let wtChart = null;
let tatChart = null;

// =========================
// DRAW CHARTS
// =========================

function drawCharts(result){

    const labels = result.map(p => p.pid);

    const waiting = result.map(p => p.waiting);

    const turnaround = result.map(p => p.turnaround);

    // Destroy old charts
    if(wtChart)
        wtChart.destroy();

    if(tatChart)
        tatChart.destroy();

    // Waiting Time Chart

    wtChart = new Chart(

        document.getElementById("wtChart"),

        {

            type:"bar",

            data:{

                labels:labels,

                datasets:[{

                    label:"Waiting Time",

                    data:waiting,

                    backgroundColor:"#3b82f6",

                    borderRadius:8

                }]

            },

            options:{

                responsive:true,

                plugins:{

                    legend:{

                        display:false

                    }

                }

            }

        }

    );

    // Turnaround Chart

    tatChart = new Chart(

        document.getElementById("tatChart"),

        {

            type:"bar",

            data:{

                labels:labels,

                datasets:[{

                    label:"Turnaround Time",

                    data:turnaround,

                    backgroundColor:"#22c55e",

                    borderRadius:8

                }]

            },

            options:{

                responsive:true,

                plugins:{

                    legend:{

                        display:false

                    }

                }

            }

        }

    );

}

// =========================
// RESET
// =========================

function reset(){

    processes=[];

    pid=1;

    displayTable();

    document.getElementById("gantt").innerHTML="";

    document.getElementById("result").innerHTML="";

    document.getElementById("resultBody").innerHTML="";

    if(wtChart)
        wtChart.destroy();

    if(tatChart)
        tatChart.destroy();

}