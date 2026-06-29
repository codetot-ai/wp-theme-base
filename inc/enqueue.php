<?php
/**
 * Enqueue Scripts and Styles
 *
 * CSS load order in <head>:
 * 1. Font preload (priority 0)
 * 2. Font CSS inline (priority 1)
 * 3. Bootstrap CSS inline (priority 2)
 * 4. Critical CSS inline (priority 2) — see critical-css.php
 * 5. Variables CSS inline (priority 2)
 * 6. Main theme CSS deferred (default priority)
 *
 * @package codetot
 */

defined( 'ABSPATH' ) || exit;

/**
 * Mark Vite dev scripts as ES modules.
 *
 * @param string $tag    Script tag HTML.
 * @param string $handle Script handle.
 * @param string $src    Script source URL.
 * @return string
 */
function codetot_mark_vite_scripts_as_modules( $tag, $handle, $src ) {
	if ( ! codetot_is_vite_dev_mode() ) {
		return $tag;
	}

	if ( ! in_array( $handle, [ 'codetot-vite-client', 'codetot-script' ], true ) ) {
		return $tag;
	}

	return sprintf(
		'<script type="module" src="%1$s" id="%2$s-js"></script>',
		esc_url( $src ),
		esc_attr( $handle )
	);
}
add_filter( 'script_loader_tag', 'codetot_mark_vite_scripts_as_modules', 20, 3 );

/**
 * Preload critical font files.
 *
 * Add your .woff2 font paths here when self-hosting fonts.
 * Keep empty for system font stack.
 */
function codetot_preload_fonts() {
	$fonts = [
		// Example: '/assets/fonts/your-font-latin.woff2',
	];

	foreach ( $fonts as $font ) {
		printf(
			'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
			esc_url( CODETOT_URI . $font )
		);
	}
}
add_action( 'wp_head', 'codetot_preload_fonts', 0 );

/**
 * Inline font CSS in <head>.
 */
function codetot_inline_font_css() {
	if ( codetot_is_vite_dev_mode() ) {
		return;
	}

	$font_css_path = CODETOT_DIR . '/assets/dist/font.css';
	if ( ! file_exists( $font_css_path ) ) {
		return;
	}

	$css = file_get_contents( $font_css_path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	if ( empty( trim( $css ) ) ) {
		return;
	}

	// Fix relative paths — inlined CSS resolves relative to HTML, not CSS file.
	$css = str_replace( '../fonts/', CODETOT_URI . '/assets/fonts/', $css );
	echo '<style id="font-css">' . $css . '</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}
add_action( 'wp_head', 'codetot_inline_font_css', 1 );

/**
 * Inline Bootstrap CSS in <head>.
 * When critical CSS is available, Bootstrap is deferred instead.
 */
function codetot_inline_bootstrap_css() {
	if ( codetot_is_vite_dev_mode() ) {
		return;
	}

	// Skip inline when critical CSS will handle above-the-fold.
	if ( codetot_get_critical_css_path() ) {
		return;
	}

	$bootstrap_css_path = CODETOT_DIR . '/assets/dist/bootstrap.css';
	if ( ! file_exists( $bootstrap_css_path ) ) {
		return;
	}

	$css = file_get_contents( $bootstrap_css_path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	echo '<style id="bootstrap-css">' . $css . '</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}
add_action( 'wp_head', 'codetot_inline_bootstrap_css', 2 );

/**
 * Inline CSS variables in <head>.
 */
function codetot_inline_variables_css() {
	if ( codetot_is_vite_dev_mode() ) {
		return;
	}

	$variables_path = CODETOT_DIR . '/variables.css';
	if ( ! file_exists( $variables_path ) ) {
		return;
	}

	$css = file_get_contents( $variables_path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	// Remove @custom-media declarations (not needed inline).
	$css = preg_replace( '/@custom-media[^;]*;/i', '', $css );
	// Minify whitespace.
	$css = preg_replace( '/\s+/', ' ', trim( $css ) );

	if ( ! empty( $css ) ) {
		echo '<style id="variables-css">' . $css . '</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
}
add_action( 'wp_head', 'codetot_inline_variables_css', 2 );

/**
 * Enqueue main front-end styles and scripts.
 */
function codetot_enqueue_assets() {
	if ( codetot_is_vite_dev_mode() ) {
		$vite_dev_server_url = codetot_get_vite_dev_server_url();

		wp_enqueue_script(
			'codetot-vite-client',
			$vite_dev_server_url . '/@vite/client',
			[],
			null,
			false
		);

		wp_enqueue_script(
			'codetot-script',
			$vite_dev_server_url . '/src/js/main.js',
			[],
			null,
			true
		);

		return;
	}

	// Main stylesheet (compiled by Vite).
	$css_file = CODETOT_DIR . '/assets/dist/main.css';
	wp_enqueue_style(
		'codetot-style',
		CODETOT_URI . '/assets/dist/main.css',
		[],
		file_exists( $css_file ) ? filemtime( $css_file ) : CODETOT_VERSION
	);

	// Main script (compiled by Vite).
	$js_file = CODETOT_DIR . '/assets/dist/main.js';
	wp_enqueue_script(
		'codetot-script',
		CODETOT_URI . '/assets/dist/main.js',
		[],
		file_exists( $js_file ) ? filemtime( $js_file ) : CODETOT_VERSION,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'codetot_enqueue_assets' );
