<?php
/**
 * Theme Setup
 *
 * @package codetot
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register theme supports, menus, and image sizes.
 */
function codetot_theme_setup() {
	load_theme_textdomain( 'codetot', get_template_directory() . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'custom-logo' );
	add_theme_support( 'automatic-feed-links' );

	add_theme_support(
		'html5',
		[
			'search-form',
			'comment-form',
			'comment-list',
			'gallery',
			'caption',
		]
	);

	register_nav_menus(
		[
			'primary-menu' => __( 'Primary Menu', 'codetot' ),
		]
	);
}
add_action( 'after_setup_theme', 'codetot_theme_setup' );

/**
 * Disable XML-RPC.
 */
add_filter( 'xmlrpc_enabled', '__return_false' );
add_filter( 'the_generator', '__return_empty_string' );
