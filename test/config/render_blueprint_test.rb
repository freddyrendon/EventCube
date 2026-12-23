require "test_helper"

class RenderBlueprintTest < ActiveSupport::TestCase
  setup { @blueprint = YAML.safe_load(Rails.root.join("render.yaml").read) }

  def web = @blueprint.fetch("services").find { |s| s["type"] == "web" }
  def env(key) = web.fetch("envVars").find { |v| v["key"] == key }

  test "a free web service named eventcube with the health check and build script" do
    assert_equal [ "eventcube", "free", "ruby", "/up" ], web.values_at("name", "plan", "runtime", "healthCheckPath")
    assert_equal "bin/render-build.sh", web["buildCommand"]
    assert File.executable?(Rails.root.join("bin/render-build.sh")), "build script must be executable"
  end

  test "a free Postgres wired in, a generated secret, and R2 settings left for the owner" do
    db = @blueprint.fetch("databases").first
    assert_equal "free", db["plan"]
    assert_equal({ "name" => db["name"], "property" => "connectionString" }, env("DATABASE_URL")["fromDatabase"])
    assert_equal true, env("SECRET_KEY_BASE")["generateValue"]
    %w[R2_ACCOUNT_ID R2_BUCKET R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY].each { |key| assert_equal false, env(key)["sync"], key }
    assert_nil web.fetch("envVars").find { |v| v["key"] == "RAILS_MASTER_KEY" }
  end

  test "builds with the same Node version as CI" do
    assert_equal Rails.root.join(".node-version").read.strip, env("NODE_VERSION")["value"]
  end

  test "the build compiles JS and CSS once, through assets:precompile" do
    script = Rails.root.join("bin/render-build.sh").read
    assert_includes script, "assets:precompile"
    assert_no_match(/npm run build/, script, "jsbundling/cssbundling already build inside assets:precompile")
  end

  test "runs a single Puma process to fit the free tier's memory" do
    assert_equal "0", env("WEB_CONCURRENCY")["value"]
  end
end
