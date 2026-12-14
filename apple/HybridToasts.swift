internal import CoreText
internal import Foundation
internal import NitroModules
internal import UIKit

final class HybridToasts: HybridNativeToastsSpec {
  @MainActor private static let presenter = ToastPresenter()

  private static func onMain<T>(_ action: @MainActor () throws -> T) throws -> T {
    if Thread.isMainThread {
      return try MainActor.assumeIsolated(action)
    }
    return try DispatchQueue.main.sync { try MainActor.assumeIsolated(action) }
  }

  static func configure(light: NativeToastStyle, dark: NativeToastStyle) throws {
    try onMain { try presenter.configure(light: light, dark: dark) }
  }

  static func show(options: NativeToastOptions) throws {
    try onMain { try presenter.show(options) }
  }

  static func update(id: String, options: NativeToastOptions) throws {
    try onMain { try presenter.update(id: id, options: options) }
  }

  static func dismiss(id: String) throws {
    try onMain { presenter.dismiss(id: id.isEmpty ? nil : id) }
  }

  static func setBottomInset(inset: Double) throws {
    try onMain { presenter.setBottomInset(max(0, inset)) }
  }

  static func registerIconFont(name: String, data: ArrayBuffer) throws {
    let fontData = data.toData(copyIfNeeded: true)
    try onMain { try ToastIconFonts.register(name: name, data: fontData) }
  }

  static func setPressHandler(handler: any Callback<String, Void>) throws {
    try onMain { presenter.pressHandler = handler }
  }
}

/// Fonts registered for toast icons, keyed by the name given at registration.
@MainActor
private enum ToastIconFonts {
  private static var descriptors: [String: CTFontDescriptor] = [:]

  static func register(name: String, data: Data) throws {
    guard let descriptor = CTFontManagerCreateFontDescriptorFromData(data as CFData) else {
      throw RuntimeError("Icon font \(name) could not be decoded.")
    }
    descriptors[name] = descriptor
  }

  static func load(name: String, size: Double) -> UIFont? {
    guard let descriptor = descriptors[name] else { return nil }
    return CTFontCreateWithFontDescriptor(descriptor, size, nil) as UIFont
  }
}

@MainActor
private final class ToastPresenter {
  private var lightStyle: NativeToastStyle?
  private var darkStyle: NativeToastStyle?
  private var window: UIWindow?
  private var toastView: ToastCardView?
  private var currentID: String?
  private var dismissWork: DispatchWorkItem?
  private var bottomInset = 0.0
  var pressHandler: (any Callback<String, Void>)?

  func setBottomInset(_ inset: Double) {
    bottomInset = inset
    guard let controller = window?.rootViewController as? ToastViewController,
          let position = toastView?.options?.position else { return }
    controller.setPosition(position, bottomInset: bottomInset)
  }

  func configure(light: NativeToastStyle, dark: NativeToastStyle) throws {
    lightStyle = light
    darkStyle = dark
    try toastView?.apply(light: light, dark: dark, options: toastView?.options)
  }

  func show(_ options: NativeToastOptions) throws {
    let scene = UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .first { $0.activationState == .foregroundActive }
    guard let scene else {
      throw RuntimeError("Cannot show a toast without an active NitroUI window scene.")
    }
    cancelTimer()
    if currentID != options.id {
      toastView?.removeFromSuperview()
      window?.isHidden = true
      window = ToastWindow(windowScene: scene)
      window?.windowLevel = .alert + 1
      window?.backgroundColor = .clear
      let controller = ToastViewController()
      window?.rootViewController = controller
      toastView = controller.card
      currentID = options.id
    }

    guard let window, let controller = window.rootViewController as? ToastViewController else {
      throw RuntimeError("Failed to create a toast overlay window.")
    }
    controller.setPosition(options.position, bottomInset: bottomInset)
    controller.card.onDismiss { [weak self] in self?.dismiss(id: options.id) }
    controller.card.onPress { [weak self] id in self?.pressHandler?.callAndForget(id) }
    window.isHidden = false
    try controller.card.apply(
      light: lightStyle ?? Self.defaultStyle,
      dark: darkStyle ?? Self.defaultStyle,
      options: options
    )
    controller.card.show()
    playHaptic(options.haptic)

    if UIAccessibility.isVoiceOverRunning {
      UIAccessibility.post(
        notification: .announcement,
        argument: options.message.isEmpty ? options.title : "\(options.title). \(options.message)"
      )
    }
    scheduleDismiss(id: options.id, duration: options.duration)
  }

  func update(id: String, options: NativeToastOptions) throws {
    guard currentID == id, let window, let controller = window.rootViewController as? ToastViewController else {
      return
    }
    cancelTimer()
    try controller.card.apply(
      light: lightStyle ?? Self.defaultStyle,
      dark: darkStyle ?? Self.defaultStyle,
      options: options
    )
    controller.setPosition(options.position, bottomInset: bottomInset)
    controller.card.show()
    scheduleDismiss(id: id, duration: options.duration)
  }

  func dismiss(id: String?) {
    guard id == nil || id == currentID, let window, let card = toastView else { return }
    cancelTimer()
    currentID = nil
    card.hide { [weak self] in
      window.isHidden = true
      guard let self, self.window === window else { return }
      self.window = nil
      self.toastView = nil
    }
  }

  private func scheduleDismiss(id: String, duration: Double) {
    guard duration > 0 else { return }
    let multiplier = UIAccessibility.isVoiceOverRunning ? 2.0 : 1.0
    let work = DispatchWorkItem { [weak self] in self?.dismiss(id: id) }
    dismissWork = work
    DispatchQueue.main.asyncAfter(deadline: .now() + duration * multiplier / 1000, execute: work)
  }

  private func cancelTimer() {
    dismissWork?.cancel()
    dismissWork = nil
  }

  private func playHaptic(_ haptic: ToastHaptic) {
    switch haptic {
    case .none:
      break
    case .success, .warning, .error:
      let type: UINotificationFeedbackGenerator.FeedbackType =
        haptic == .success ? .success : (haptic == .warning ? .warning : .error)
      let generator = UINotificationFeedbackGenerator()
      generator.prepare()
      generator.notificationOccurred(type)
    case .light, .medium, .heavy:
      let style: UIImpactFeedbackGenerator.FeedbackStyle =
        haptic == .light ? .light : (haptic == .medium ? .medium : .heavy)
      let generator = UIImpactFeedbackGenerator(style: style)
      generator.prepare()
      generator.impactOccurred()
    }
  }

  private static let defaultStyle = NativeToastStyle(
    background: 0xffffffff,
    title: 0x16151dff,
    message: 0x615d72ff,
    titleFont: "",
    messageFont: "",
    iconFont: "",
    titleSize: 15,
    messageSize: 13,
    iconSize: 19,
    cornerRadius: 22,
    borderColor: nil,
    borderWidth: 0,
    shadowColor: 0x000000ff,
    shadowOpacity: 0.16,
    shadowRadius: 16,
    glass: false,
    glassTint: nil,
    snackbar: false
  )
}

/// A window that only takes touches on the toast card, so the app keeps receiving
/// touches everywhere else, such as a drag on a sheet, while a toast is showing.
@MainActor
private final class ToastWindow: UIWindow {
  override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? {
    let view = super.hitTest(point, with: event)
    return view === self || view === rootViewController?.view ? nil : view
  }
}

@MainActor
private final class ToastViewController: UIViewController {
  let card = ToastCardView()
  private var position: ToastPosition = .top
  private var bottomInset = 0.0
  private var positionConstraint: NSLayoutConstraint?

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = .clear
    card.translatesAutoresizingMaskIntoConstraints = false
    view.addSubview(card)
    NSLayoutConstraint.activate([
      card.centerXAnchor.constraint(equalTo: view.centerXAnchor),
      card.leadingAnchor.constraint(greaterThanOrEqualTo: view.leadingAnchor, constant: 16),
      card.trailingAnchor.constraint(lessThanOrEqualTo: view.trailingAnchor, constant: -16),
      card.widthAnchor.constraint(greaterThanOrEqualToConstant: 200),
      card.widthAnchor.constraint(lessThanOrEqualToConstant: 360),
    ])
    positionToast(bottomInset: bottomInset)
  }

  func positionToast(bottomInset: Double) {
    self.bottomInset = bottomInset
    positionConstraint?.isActive = false
    if position == .top {
      positionConstraint = card.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 12)
    } else {
      positionConstraint = card.bottomAnchor.constraint(
        equalTo: view.safeAreaLayoutGuide.bottomAnchor,
        constant: -12 - bottomInset
      )
    }
    positionConstraint?.isActive = true
  }

  func setPosition(_ position: ToastPosition, bottomInset: Double) {
    self.position = position
    self.bottomInset = bottomInset
    positionToast(bottomInset: bottomInset)
  }
}

@MainActor
private final class ToastCardView: UIView {
  private let horizontal = UIStackView()
  private let iconLabel = UILabel()
  private let spinner = UIActivityIndicatorView(style: .medium)
  private let textStack = UIStackView()
  private let titleLabel = UILabel()
  private let messageLabel = UILabel()
  private var dismissAction: (() -> Void)?
  private var pressAction: ((String) -> Void)?
  private var appearanceStyles: (light: NativeToastStyle, dark: NativeToastStyle)?
  var options: NativeToastOptions?
  private let glassView = UIVisualEffectView(effect: nil)
  private var glassEffect: UIVisualEffect?

  override init(frame: CGRect) {
    super.init(frame: frame)
    configureViews()
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) has not been implemented")
  }

  private func configureViews() {
    layer.masksToBounds = false
    glassView.isUserInteractionEnabled = false
    glassView.clipsToBounds = true
    glassView.translatesAutoresizingMaskIntoConstraints = false
    addSubview(glassView)
    NSLayoutConstraint.activate([
      glassView.leadingAnchor.constraint(equalTo: leadingAnchor),
      glassView.trailingAnchor.constraint(equalTo: trailingAnchor),
      glassView.topAnchor.constraint(equalTo: topAnchor),
      glassView.bottomAnchor.constraint(equalTo: bottomAnchor),
    ])
    layer.shadowColor = UIColor.black.cgColor
    layer.shadowOpacity = 0.16
    layer.shadowRadius = 16
    layer.shadowOffset = CGSize(width: 0, height: 6)

    horizontal.axis = .horizontal
    horizontal.alignment = .center
    horizontal.spacing = 12
    horizontal.translatesAutoresizingMaskIntoConstraints = false
    addSubview(horizontal)
    NSLayoutConstraint.activate([
      horizontal.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 16),
      horizontal.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -16),
      horizontal.topAnchor.constraint(equalTo: topAnchor, constant: 12),
      horizontal.bottomAnchor.constraint(equalTo: bottomAnchor, constant: -12),
    ])

    iconLabel.font = .systemFont(ofSize: 19, weight: .semibold)
    iconLabel.textAlignment = .center
    iconLabel.setContentHuggingPriority(.required, for: .horizontal)
    iconLabel.isHidden = true
    spinner.hidesWhenStopped = true
    textStack.axis = .vertical
    textStack.spacing = 2
    titleLabel.numberOfLines = 2
    titleLabel.font = .systemFont(ofSize: 15, weight: .semibold)
    titleLabel.textAlignment = .natural
    messageLabel.numberOfLines = 3
    messageLabel.font = .systemFont(ofSize: 13)
    messageLabel.textAlignment = .natural
    textStack.addArrangedSubview(titleLabel)
    textStack.addArrangedSubview(messageLabel)
    horizontal.addArrangedSubview(iconLabel)
    horizontal.addArrangedSubview(spinner)
    horizontal.addArrangedSubview(textStack)
    textStack.alignment = .fill
    textStack.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)

    let pan = UIPanGestureRecognizer(target: self, action: #selector(handlePan(_:)))
    addGestureRecognizer(pan)
    addGestureRecognizer(UITapGestureRecognizer(target: self, action: #selector(handleTap)))
  }

  override func traitCollectionDidChange(_ previousTraitCollection: UITraitCollection?) {
    super.traitCollectionDidChange(previousTraitCollection)
    guard previousTraitCollection?.userInterfaceStyle != traitCollection.userInterfaceStyle,
          let styles = appearanceStyles else { return }
    do {
      try apply(light: styles.light, dark: styles.dark, options: options)
    } catch {
      NSLog("Failed to update toast appearance: %@", String(describing: error))
    }
  }

  func apply(light: NativeToastStyle, dark: NativeToastStyle, options: NativeToastOptions?) throws {
    appearanceStyles = (light, dark)
    guard let options else { return }
    let isDark = traitCollection.userInterfaceStyle == .dark
    let style = isDark ? dark : light
    self.options = options
    if #available(iOS 26.0, *), style.glass {
      let glass = UIGlassEffect(style: .regular)
      glass.tintColor = style.glassTint.map(UIColor.init(rgba:))
      glassEffect = glass
      glassView.effect = glass
      glassView.isHidden = false
      backgroundColor = .clear
    } else {
      glassEffect = nil
      glassView.effect = nil
      glassView.isHidden = true
      backgroundColor = UIColor(rgba: style.background)
    }
    layer.cornerRadius = style.cornerRadius
    layer.cornerCurve = .continuous
    glassView.layer.cornerRadius = style.cornerRadius
    glassView.layer.cornerCurve = .continuous
    setNeedsLayout()
    layer.borderWidth = style.borderColor == nil ? 0 : style.borderWidth
    layer.borderColor = style.borderColor.map { UIColor(rgba: $0).cgColor }
    layer.shadowColor = UIColor(rgba: style.shadowColor).cgColor
    layer.shadowOpacity = Float(style.shadowOpacity)
    layer.shadowRadius = style.shadowRadius
    titleLabel.text = options.title
    messageLabel.text = options.message
    messageLabel.isHidden = options.message.isEmpty
    let tint = UIColor(rgba: (isDark ? options.tintDark : nil) ?? options.tint ?? style.title)
    iconLabel.textColor = tint
    titleLabel.textColor = UIColor(rgba: style.title)
    messageLabel.textColor = UIColor(rgba: style.message)
    titleLabel.font = scaledFont(name: style.titleFont, size: style.titleSize, weight: .semibold)
    messageLabel.font = scaledFont(name: style.messageFont, size: style.messageSize, weight: .regular)
    iconLabel.font = iconFont(name: style.iconFont, size: style.iconSize)
    accessibilityLabel = options.message.isEmpty ? options.title : "\(options.title). \(options.message)"
    isAccessibilityElement = true
    accessibilityTraits = options.pressable ? .button : .staticText

    if options.icon == "loading" {
      iconLabel.isHidden = true
      spinner.color = tint
      spinner.startAnimating()
    } else {
      spinner.stopAnimating()
      iconLabel.isHidden = options.icon.isEmpty
      iconLabel.text = symbol(for: options.icon)
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    layer.shadowPath = UIBezierPath(roundedRect: bounds, cornerRadius: layer.cornerRadius).cgPath
  }

  func show() {
    let duration = UIAccessibility.isReduceMotionEnabled ? 0.15 : 0.4
    let offset: CGFloat = options?.position == .bottom ? 28 : -28
    transform = CGAffineTransform(translationX: 0, y: offset)
    // Glass renders blank under a translucent parent, so glass cards materialize the
    // effect and fade their content and shadow instead of the whole card.
    let glass = glassEffect
    if glass != nil {
      alpha = 1
      glassView.effect = nil
      horizontal.alpha = 0
      fadeShadow(to: layer.shadowOpacity, from: 0, duration: duration)
    } else {
      alpha = 0
    }
    UIView.animate(
      withDuration: duration,
      delay: 0,
      usingSpringWithDamping: UIAccessibility.isReduceMotionEnabled ? 1 : 0.76,
      initialSpringVelocity: 0,
      options: [.beginFromCurrentState, .allowUserInteraction]
    ) {
      if let glass {
        self.glassView.effect = glass
        self.horizontal.alpha = 1
      } else {
        self.alpha = 1
      }
      self.transform = .identity
    }
  }

  func hide(completion: @escaping () -> Void) {
    let duration = UIAccessibility.isReduceMotionEnabled ? 0.1 : 0.2
    let offset: CGFloat = options?.position == .bottom ? 28 : -28
    let isGlass = glassEffect != nil
    if isGlass {
      fadeShadow(to: 0, from: layer.shadowOpacity, duration: duration)
    }
    UIView.animate(withDuration: duration, animations: {
      if isGlass {
        self.glassView.effect = nil
        self.horizontal.alpha = 0
      } else {
        self.alpha = 0
      }
      self.transform = CGAffineTransform(translationX: 0, y: offset)
    }, completion: { _ in completion() })
  }

  private func fadeShadow(to target: Float, from start: Float, duration: TimeInterval) {
    let animation = CABasicAnimation(keyPath: "shadowOpacity")
    animation.fromValue = start
    animation.toValue = target
    animation.duration = duration
    if target == 0 {
      animation.fillMode = .forwards
      animation.isRemovedOnCompletion = false
    }
    layer.add(animation, forKey: "shadowOpacity")
  }

  @objc private func handleTap() {
    if let options, options.pressable {
      pressAction?(options.id)
    } else {
      dismissAction?()
    }
  }

  @objc private func handlePan(_ recognizer: UIPanGestureRecognizer) {
    let translation = recognizer.translation(in: self)
    if recognizer.state == .changed {
      transform = CGAffineTransform(translationX: 0, y: translation.y)
    } else if recognizer.state == .ended {
      if abs(translation.y) > 40 {
        dismissAction?()
      } else {
        UIView.animate(withDuration: 0.18) { self.transform = .identity }
      }
    }
  }

  func onDismiss(_ action: @escaping () -> Void) {
    dismissAction = action
  }

  func onPress(_ action: @escaping (String) -> Void) {
    pressAction = action
  }

  private func scaledFont(name: String, size: Double, weight: UIFont.Weight) -> UIFont {
    let font = (name.isEmpty ? nil : UIFont(name: name, size: size)) ?? .systemFont(ofSize: size, weight: weight)
    return UIFontMetrics(forTextStyle: .body).scaledFont(for: font)
  }

  private func iconFont(name: String, size: Double) -> UIFont {
    if name.isEmpty { return .systemFont(ofSize: size, weight: .semibold) }
    return ToastIconFonts.load(name: name, size: size)
      ?? UIFont(name: name, size: size)
      ?? .systemFont(ofSize: size, weight: .semibold)
  }

  private func symbol(for icon: String) -> String {
    switch icon {
    case "check-circle": return "✓"
    case "alert": return "!"
    case "information": return "i"
    case "heart": return "♥"
    default: return icon
    }
  }
}

private extension UIColor {
  /// Creates a colour from the 0xRRGGBBAA number `processColor` returns.
  convenience init(rgba value: Double) {
    let number = UInt32(truncatingIfNeeded: Int64(value))
    self.init(
      red: Double((number >> 24) & 0xff) / 255,
      green: Double((number >> 16) & 0xff) / 255,
      blue: Double((number >> 8) & 0xff) / 255,
      alpha: Double(number & 0xff) / 255
    )
  }
}
