<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

abstract class Controller
{
    // Needed by every $this->authorize() call in the controllers.
    use AuthorizesRequests;
}
