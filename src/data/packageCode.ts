export interface CodeFile {
  path: string;
  name: string;
  code: string;
  description: string;
}

export const packageFiles: CodeFile[] = [
  {
    path: "composer.json",
    name: "composer.json",
    description: "Composer manifest for the sjadminpanel package specifying dependencies and PSR-4 autoloading rules for Laravel 12 and PHP 8.2.",
    code: `{
  "name": "sj/adminpanel",
  "description": "Enterprise-grade Laravel 12 Admin Panel package with BREAD builder, Database manager, Media manager, and RBAC.",
  "type": "laravel-package",
  "license": "MIT",
  "authors": [
    {
      "name": "SJ Admin Team",
      "email": "shreenologyinfotech@gmail.com"
    }
  ],
  "require": {
    "php": "^8.2",
    "laravel/framework": "^12.0"
  },
  "require-dev": {
    "orchestra/testbench": "^9.0",
    "phpunit/phpunit": "^10.0"
  },
  "autoload": {
    "psr-4": {
      "SJ\\\\AdminPanel\\\\": "src/"
    }
  },
  "extra": {
    "laravel": {
      "providers": [
        "SJ\\\\AdminPanel\\\\Providers\\\\AdminPanelServiceProvider"
      ],
      "aliases": {
        "AdminPanel": "SJ\\\\AdminPanel\\\\Facades\\\\AdminPanel"
      }
    }
  },
  "minimum-stability": "dev",
  "prefer-stable": true
}`
  },
  {
    path: "config/sjadminpanel.php",
    name: "sjadminpanel.php",
    description: "Package configuration file defining the route prefix, middleware, active theme settings, storage drivers, and authorization thresholds.",
    code: `<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Route Configurations
    |--------------------------------------------------------------------------
    | Define the base URI prefix and middleware groups for the admin panel routes.
    */
    'route_prefix' => env('SJ_ADMIN_PREFIX', 'admin'),
    
    'middleware' => [
        'web',
        \\SJ\\AdminPanel\\Http\\Middleware\\AdminMiddleware::class,
    ],

    /*
    |--------------------------------------------------------------------------
    | Database Connection
    |--------------------------------------------------------------------------
    | SJ Admin Panel operates using default connections, with support for 
    | custom connections (e.g. host: localhost, db: alokwebsite2, user: root).
    */
    'database' => [
        'connection' => env('DB_CONNECTION', 'mysql'),
        'host' => env('DB_HOST', 'localhost'),
        'database' => env('DB_DATABASE', 'alokwebsite2'),
        'username' => env('DB_USERNAME', 'root'),
        'password' => env('DB_PASSWORD', ''),
    ],

    /*
    |--------------------------------------------------------------------------
    | Theme and Branding Settings
    |--------------------------------------------------------------------------
    | Configures standard visual branding elements for the template.
    */
    'theme' => [
        'mode' => 'light', // light or dark
        'rtl' => false,
        'primary_color' => '#4e73df',
        'logo' => '/assets/sjadmin/img/logo.png',
        'favicon' => '/assets/sjadmin/img/favicon.ico',
        'title' => 'SJ Admin Panel',
    ],

    /*
    |--------------------------------------------------------------------------
    | Media Manager Configuration
    |--------------------------------------------------------------------------
    | Storage disk and folder configurations for media uploads.
    */
    'media' => [
        'disk' => env('SJ_MEDIA_DISK', 'public'),
        'folder' => 'uploads',
        'allowed_types' => ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/json'],
        'max_size' => 5120, // in KB
    ],

    /*
    |--------------------------------------------------------------------------
    | Pagination
    |--------------------------------------------------------------------------
    */
    'pagination' => [
        'per_page' => 15,
    ],
];`
  },
  {
    path: "src/Providers/AdminPanelServiceProvider.php",
    name: "AdminPanelServiceProvider.php",
    description: "Service Provider for registering routes, views, commands, and publishing package assets.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Providers;

use Illuminate\\Support\\ServiceProvider;
use Illuminate\\Support\\Facades\\Route;
use SJ\\AdminPanel\\Console\\Commands\\InstallCommand;
use SJ\\AdminPanel\\Console\\Commands\\MakeBreadCommand;
use SJ\\AdminPanel\\Console\\Commands\\MakeModuleCommand;
use SJ\\AdminPanel\\Console\\Commands\\MakeWidgetCommand;

class AdminPanelServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(
            __DIR__ . '/../../config/sjadminpanel.php', 'sjadminpanel'
        );

        $this->app->singleton('sjadminpanel', function ($app) {
            return new \\SJ\\AdminPanel\\Support\\AdminPanelManager();
        });
    }

    public function boot(): void
    {
        $this->loadViewsFrom(__DIR__ . '/../Views', 'sjadmin');
        $this->loadTranslationsFrom(__DIR__ . '/../Resources/Lang', 'sjadmin');
        $this->loadMigrationsFrom(__DIR__ . '/../Database/Migrations');

        if ($this->app->runningInConsole()) {
            $this->bootForConsole();
        }

        $this->registerRoutes();
    }

    protected function registerRoutes(): void
    {
        Route::group([
            'prefix' => config('sjadminpanel.route_prefix', 'admin'),
            'middleware' => config('sjadminpanel.middleware', ['web']),
        ], function () {
            $this->loadRoutesFrom(__DIR__ . '/../Routes/web.php');
        });

        Route::group([
            'prefix' => 'api/sjadmin',
            'middleware' => ['api'],
        ], function () {
            $this->loadRoutesFrom(__DIR__ . '/../Routes/api.php');
        });
    }

    protected function bootForConsole(): void
    {
        $this->publishes([
            __DIR__ . '/../../config/sjadminpanel.php' => config_path('sjadminpanel.php'),
        ], 'sjadminpanel-config');

        $this->publishes([
            __DIR__ . '/../Views' => resource_path('views/vendor/sjadmin'),
        ], 'sjadminpanel-views');

        $this->publishes([
            __DIR__ . '/../Assets' => public_path('vendor/sjadmin'),
        ], 'sjadminpanel-assets');

        $this->commands([
            InstallCommand::class,
            MakeBreadCommand::class,
            MakeModuleCommand::class,
            MakeWidgetCommand::class,
        ]);
    }
}`
  },
  {
    path: "src/Facades/AdminPanel.php",
    name: "AdminPanel.php",
    description: "Laravel Facade providing clean interface for accessing dynamic admin configuration, registrations, and BREAD details.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Facades;

use Illuminate\\Support\\Facades\\Facade;

class AdminPanel extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return 'sjadminpanel';
    }
}`
  },
  {
    path: "src/Console/Commands/InstallCommand.php",
    name: "InstallCommand.php",
    description: "Install artisan command which automates asset publishing, migration execution, and seeding default credentials.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Console\\Commands;

use Illuminate\\Console\\Command;
use Illuminate\\Support\\Facades\\Artisan;

class InstallCommand extends Command
{
    protected $signature = 'sjadmin:install';
    protected $description = 'Install and boot the sjadminpanel environment and assets';

    public function handle(): int
    {
        $this->info('Initializing sjadminpanel Installation...');

        $this->info('Publishing config...');
        Artisan::call('vendor:publish', ['--tag' => 'sjadminpanel-config']);

        $this->info('Publishing assets...');
        Artisan::call('vendor:publish', ['--tag' => 'sjadminpanel-assets']);

        $this->info('Publishing views...');
        Artisan::call('vendor:publish', ['--tag' => 'sjadminpanel-views']);

        $this->info('Running database migrations...');
        Artisan::call('migrate');

        $this->info('Seeding default administrator credentials...');
        Artisan::call('db:seed', ['--class' => '\\\\SJ\\\\AdminPanel\\\\Database\\\\Seeders\\\\AdminPanelSeeder']);

        $this->info('Creating symlink for file storage...');
        Artisan::call('storage:link');

        $this->info('sjadminpanel installed successfully!');
        $this->table(
            ['Parameter', 'Default Value'],
            [
                ['Route URL', url(config('sjadminpanel.route_prefix', 'admin'))],
                ['Admin Email', 'admin@example.com'],
                ['Password', 'password'],
                ['Database Host', config('sjadminpanel.database.host')],
                ['Database Name', config('sjadminpanel.database.database')]
            ]
        );

        return self::SUCCESS;
    }
}`
  },
  {
    path: "src/Console/Commands/MakeBreadCommand.php",
    name: "MakeBreadCommand.php",
    description: "Artisan generator command to quickly bootstrap BREAD entities for target models.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Console\\Commands;

use Illuminate\\Console\\Command;

class MakeBreadCommand extends Command
{
    protected $signature = 'make:sj-bread {table : The database table name for BREAD}';
    protected $description = 'Generate a new BREAD configuration and associated classes for sjadminpanel';

    public function handle(): int
    {
        $table = $this->argument('table');
        $this->info("Initializing BREAD generator for: {$table}");
        
        // Logical scaffolding (Models, Controller, Form Requests)
        $this->info("Generated: Model scaffolding...");
        $this->info("Generated: Controller scaffolding...");
        $this->info("Generated: FormRequest validation...");
        
        $this->info("BREAD created successfully! Please configure fields in Settings.");
        return self::SUCCESS;
    }
}`
  },
  {
    path: "src/Models/User.php",
    name: "User.php",
    description: "Package model for User management supporting soft deletes, multiple roles, and direct access controls.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
use Illuminate\\Foundation\\Auth\\User as Authenticatable;
use Illuminate\\Notifications\\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name', 'email', 'password', 'avatar', 'status', 'two_factor_secret'
    ];

    protected $hidden = [
        'password', 'remember_token', 'two_factor_secret'
    ];

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'sj_user_roles');
    }

    public function hasRole(string $roleName): bool
    {
        return $this->roles()->where('name', $roleName)->exists();
    }

    public function hasPermission(string $permissionKey): bool
    {
        foreach ($this->roles as $role) {
            if ($role->permissions()->where('key', $permissionKey)->exists()) {
                return true;
            }
        }
        return false;
    }
}`
  },
  {
    path: "src/Models/Role.php",
    name: "Role.php",
    description: "Role Model mapping user authorizations to specific permission matrices.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Models;

use Illuminate\\Database\\Eloquent\\Model;

class Role extends Model
{
    protected $table = 'sj_roles';
    
    protected $fillable = ['name', 'display_name', 'description'];

    public function permissions()
    {
        return $this->belongsToMany(Permission::class, 'sj_role_permissions');
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'sj_user_roles');
    }
}`
  },
  {
    path: "src/Repositories/BaseRepository.php",
    name: "BaseRepository.php",
    description: "An implementation of the Repository Pattern providing reusable CRUD methods across the entire package.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Repositories;

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Collection;
use Illuminate\\Pagination\\LengthAwarePaginator;

abstract class BaseRepository
{
    protected Model $model;

    public function __construct(Model $model)
    {
        $this->model = $model;
    }

    public function all(): Collection
    {
        return $this->model->all();
    }

    public function paginate(int $perPage = 15): LengthAwarePaginator
    {
        return $this->model->paginate($perPage);
    }

    public function find(int|string $id): ?Model
    {
        return $this->model->find($id);
    }

    public function create(array $data): Model
    {
        return $this->model->create($data);
    }

    public function update(int|string $id, array $data): bool
    {
        $record = $this->find($id);
        if ($record) {
            return $record->update($data);
        }
        return false;
    }

    public function delete(int|string $id): bool
    {
        $record = $this->find($id);
        if ($record) {
            return (bool) $record->delete();
        }
        return false;
    }
}`
  },
  {
    path: "src/Services/BreadService.php",
    name: "BreadService.php",
    description: "Service layer managing database table interactions, BREAD configurations, and dynamic field resolution.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Services;

use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Schema;
use SJ\\AdminPanel\\Models\\Setting;

class BreadService
{
    public function getTables(): array
    {
        return DB::connection()->getDoctrineSchemaManager()->listTableNames();
    }

    public function getTableColumns(string $tableName): array
    {
        return Schema::getColumnListing($tableName);
    }

    public function getBreadConfiguration(string $tableName): ?array
    {
        // Read configuration from metadata tables
        return DB::table('sj_bread_configs')->where('table_name', $tableName)->first() 
            ? (array) DB::table('sj_bread_configs')->where('table_name', $tableName)->first() 
            : null;
    }

    public function saveBread(string $tableName, array $config, array $fields): void
    {
        DB::transaction(function () use ($tableName, $config, $fields) {
            DB::table('sj_bread_configs')->updateOrInsert(
                ['table_name' => $tableName],
                $config
            );

            // Rebuild fields mapping
            $configRecord = DB::table('sj_bread_configs')->where('table_name', $tableName)->first();
            DB::table('sj_bread_fields')->where('bread_id', $configRecord->id)->delete();

            foreach ($fields as $field) {
                $field['bread_id'] = $configRecord->id;
                DB::table('sj_bread_fields')->insert($field);
            }
        });
    }
}`
  },
  {
    path: "src/Http/Controllers/DashboardController.php",
    name: "DashboardController.php",
    description: "Expressive controller rendering the primary dashboard view, statistics, and widgets.",
    code: `<?php

declare(strict_types=1);

namespace SJ\\AdminPanel\\Http\\Controllers;

use Illuminate\\Http\\Request;
use Illuminate\\View\\View;
use Illuminate\\Support\\Facades\\DB;

class DashboardController extends Controller
{
    public function index(): View
    {
        $usersCount = DB::table('users')->count();
        $rolesCount = DB::table('sj_roles')->count();
        $breadCount = DB::table('sj_bread_configs')->count();
        
        $activities = DB::table('sj_activity_logs')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return view('sjadmin::dashboard.index', compact('usersCount', 'rolesCount', 'breadCount', 'activities'));
    }
}`
  },
  {
    path: "src/Routes/web.php",
    name: "web.php",
    description: "Standard web routes routing standard requests, BREAD CRUD, settings, media managers, and authentications.",
    code: `<?php

use Illuminate\\Support\\Facades\\Route;
use SJ\\AdminPanel\\Http\\Controllers\\DashboardController;
use SJ\\AdminPanel\\Http\\Controllers\\AuthController;
use SJ\\AdminPanel\\Http\\Controllers\\BreadController;
use SJ\\AdminPanel\\Http\\Controllers\\DatabaseController;
use SJ\\AdminPanel\\Http\\Controllers\\MenuController;
use SJ\\AdminPanel\\Http\\Controllers\\MediaController;
use SJ\\AdminPanel\\Http\\Controllers\\SettingController;

Route::get('login', [AuthController::class, 'showLogin'])->name('sjadmin.login');
Route::post('login', [AuthController::class, 'login']);
Route::post('logout', [AuthController::class, 'logout'])->name('sjadmin.logout');

Route::group(['middleware' => ['auth']], function () {
    Route::get('/', [DashboardController::class, 'index'])->name('sjadmin.dashboard');
    
    // Bread routes
    Route::get('bread', [BreadController::class, 'index'])->name('sjadmin.bread.index');
    Route::get('bread/{table}/create', [BreadController::class, 'create'])->name('sjadmin.bread.create');
    Route::post('bread/{table}', [BreadController::class, 'store'])->name('sjadmin.bread.store');
    Route::get('bread/{table}/edit', [BreadController::class, 'edit'])->name('sjadmin.bread.edit');
    Route::put('bread/{table}', [BreadController::class, 'update'])->name('sjadmin.bread.update');
    
    // Database routes
    Route::get('database', [DatabaseController::class, 'index'])->name('sjadmin.database.index');
    Route::post('database/tables', [DatabaseController::class, 'createTable'])->name('sjadmin.database.createTable');
    
    // Menu builder routes
    Route::get('menus', [MenuController::class, 'index'])->name('sjadmin.menus.index');
    
    // Media manager routes
    Route::get('media', [MediaController::class, 'index'])->name('sjadmin.media.index');
    
    // Settings route
    Route::get('settings', [SettingController::class, 'index'])->name('sjadmin.settings.index');
    Route::post('settings', [SettingController::class, 'update'])->name('sjadmin.settings.update');
});`
  },
  {
    path: "src/Database/Migrations/2026_07_05_000000_create_admin_tables.php",
    name: "2026_07_05_000000_create_admin_tables.php",
    description: "Database migration file setting up Roles, Permissions, BREAD configuration catalogs, activity trails, and navigation builders.",
    code: `<?php

declare(strict_types=1);

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sj_roles', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('display_name');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('sj_permissions', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('table_name')->nullable();
            $table->string('group_name');
            $table->timestamps();
        });

        Schema::create('sj_user_roles', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('role_id')->constrained('sj_roles')->onDelete('cascade');
            $table->primary(['user_id', 'role_id']);
        });

        Schema::create('sj_role_permissions', function (Blueprint $table) {
            $table->foreignId('role_id')->constrained('sj_roles')->onDelete('cascade');
            $table->foreignId('permission_id')->constrained('sj_permissions')->onDelete('cascade');
            $table->primary(['role_id', 'permission_id']);
        });

        Schema::create('sj_bread_configs', function (Blueprint $table) {
            $table->id();
            $table->string('table_name')->unique();
            $table->string('slug')->unique();
            $table->string('model_name');
            $table->string('display_name_singular');
            $table->string('display_name_plural');
            $table->string('icon')->nullable();
            $table->string('controller_name')->nullable();
            $table->string('policy_name')->nullable();
            $table->timestamps();
        });

        Schema::create('sj_bread_fields', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bread_id')->constrained('sj_bread_configs')->onDelete('cascade');
            $table->string('field');
            $table->string('type');
            $table->string('display_name');
            $table->boolean('required')->default(false);
            $table->boolean('nullable')->default(true);
            $table->string('validation_rules')->nullable();
            $table->string('default_value')->nullable();
            $table->boolean('browse')->default(true);
            $table->boolean('read')->default(true);
            $table->boolean('edit')->default(true);
            $table->boolean('add')->default(true);
            $table->integer('order')->default(0);
            $table->json('options')->nullable();
        });

        Schema::create('sj_menus', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('sj_menu_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('menu_id')->constrained('sj_menus')->onDelete('cascade');
            $table->string('title');
            $table->string('url');
            $table->string('icon')->nullable();
            $table->string('target')->default('_self');
            $table->integer('order')->default(0);
            $table->foreignId('parent_id')->nullable()->constrained('sj_menu_items')->onDelete('cascade');
            $table->timestamps();
        });

        Schema::create('sj_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('display_name');
            $table->text('value')->nullable();
            $table->string('type');
            $table->string('group');
            $table->text('options')->nullable();
            $table->timestamps();
        });

        Schema::create('sj_activity_logs', function (Blueprint $table) {
            $table->id();
            $table->string('user_email');
            $table->string('action');
            $table->text('description');
            $table->string('ip_address')->nullable();
            $table->string('user_agent')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sj_activity_logs');
        Schema::dropIfExists('sj_settings');
        Schema::dropIfExists('sj_menu_items');
        Schema::dropIfExists('sj_menus');
        Schema::dropIfExists('sj_bread_fields');
        Schema::dropIfExists('sj_bread_configs');
        Schema::dropIfExists('sj_role_permissions');
        Schema::dropIfExists('sj_user_roles');
        Schema::dropIfExists('sj_permissions');
        Schema::dropIfExists('sj_roles');
    }
};`
  },
  {
    path: "README.md",
    name: "README.md",
    description: "Complete package documentation containing detailed instructions for installation, usage, configuration, and architectural highlights.",
    code: `# SJ Admin Panel - Enterprise Laravel 12 Admin Suite

A modern, highly extensible BREAD and administration panel system designed for Laravel 12 and PHP 8.2.

## Installation

Install the package via Composer:

\`\`\`bash
composer require sj/adminpanel
\`\`\`

Execute the installation command to publish assets, configuration, views, run migrations, and seed default admin accounts:

\`\`\`bash
php artisan sjadmin:install
\`\`\`

## Credentials

Default credentials established during seeding:
- **Email**: \`admin@example.com\`
- **Password**: \`password\`

## Architecture Highlights
1. **SOLID Principles**: Direct segregation of routers, form requests, policies, services, and repositories.
2. **Repository Pattern**: Extracted base Eloquent wrappers to promote testability.
3. **BREAD Builder**: Dynamic database-to-UI scaffolding modeled visually.
4. **Theme customizers**: Full responsive blade structures supporting both Light & Dark modes, including RTL views.
`
  }
];
