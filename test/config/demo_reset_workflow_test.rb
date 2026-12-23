require "test_helper"

class DemoResetWorkflowTest < ActiveSupport::TestCase
  setup do
    @workflow = YAML.safe_load(Rails.root.join(".github/workflows/demo-reset.yml").read)
    @job = @workflow.fetch("jobs").fetch("reset")
  end

  test "runs nightly and on demand" do
    triggers = @workflow.fetch(true) # YAML 1.1 reads the `on:` key as true
    assert triggers.key?("workflow_dispatch")
    assert_match(/\A\d+ \d+ \* \* \*\z/, triggers.fetch("schedule").first.fetch("cron"))
  end

  test "resets the production database from a repo secret, and skips cleanly without it" do
    assert_equal "${{ secrets.DEMO_DATABASE_URL }}", @job.fetch("env").fetch("DATABASE_URL")
    steps = @job.fetch("steps")
    skip_step = steps.find { |s| s["if"].to_s.include?("env.DATABASE_URL == ''") }
    assert skip_step, "a step explains the skip when the secret is missing"
    reset = steps.find { |s| s["run"].to_s.include?("bin/rails demo:reset") }
    assert_includes reset["if"].to_s, "env.DATABASE_URL != ''"
  end

  test "passes the optional R2 secrets so the reset can delete visitors' photos" do
    env = @job.fetch("env")
    %w[R2_ACCOUNT_ID R2_BUCKET R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY].each do |key|
      assert_equal "${{ secrets.#{key} }}", env[key], key
    end
  end
end
