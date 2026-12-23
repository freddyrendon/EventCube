require "test_helper"

class EventPhotoTest < ActiveSupport::TestCase
  def attach(io, filename, content_type)
    event = events(:concert)
    event.photo.attach(io: io, filename: filename, content_type: content_type)
    event
  end

  test "accepts a small PNG" do
    event = attach(file_fixture("photo.png").open, "photo.png", "image/png")

    assert event.valid?, event.errors.full_messages.inspect
  end

  test "refuses a file that isn't an image, whatever its name says" do
    event = attach(file_fixture("not_a_photo.jpg").open, "not_a_photo.jpg", "image/jpeg")

    assert_not event.valid?
    assert_includes event.errors[:photo], "must be a JPEG, PNG, WebP or GIF image"
  end

  test "refuses an image over 5 MB" do
    big = StringIO.new(file_fixture("photo.png").binread + ("\0" * 5.megabytes))
    event = attach(big, "big.png", "image/png")

    assert_not event.valid?
    assert_includes event.errors[:photo], "must be 5 MB or smaller"
  end
end
