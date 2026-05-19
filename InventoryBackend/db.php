<?php
$conn = mysqli_connect("localhost:3307", "root", "", "task_app");
if (!$conn) {
    die(json_encode(["status" => "error", "message" => "DB connection failed"]));
}
?>