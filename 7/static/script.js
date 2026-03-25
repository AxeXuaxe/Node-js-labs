window.onload = function() {

    fetch("/data.json")
        .then(r => r.json())
        .then(data => {
            document.getElementById("json").textContent =
                JSON.stringify(data, null, 2);
        });

    fetch("/data.xml")
        .then(r => r.text())
        .then(data => {
            document.getElementById("xml").textContent = data;
        });

}