<?php
/**
 * Setup environments
 *
 * @package codetot
 * @author codetot
 * @since 0.0.1
 */

/**
 * Get the current site host.
 *
 * @return string
 */
function codetot_get_site_host() {
	$host = wp_parse_url( home_url( '/' ), PHP_URL_HOST );

	return is_string( $host ) ? strtolower( $host ) : '';
}

/**
 * Check if running on a local development environment.
 *
 * Detects local development by checking for common local TLDs:
 * - .test  (LocalWP, manual)
 * - .local (LocalWP, Laravel Valet)
 * - .lndo.site (Lando Docker)
 *
 * @return bool
 */
function codetot_is_localhost() {
	$host = codetot_get_site_host();

	if ( '' === $host ) {
		return false;
	}

	// Check for local development TLDs.
	if ( str_ends_with( $host, '.test' ) || str_ends_with( $host, '.local' ) || str_contains( $host, '.lndo.site' ) ) {
		return true;
	}

	// Check for common local IPs and hostnames.
	$local_hosts = [ 'localhost', '127.0.0.1' ];

	return in_array( $host, $local_hosts, true );
}

/**
 * Get the local Vite dev server URL.
 *
 * @return string
 */
function codetot_get_vite_dev_server_url() {
	return 'http://127.0.0.1:5173';
}

/**
 * Check if local Vite dev mode is available.
 *
 * Pings the Vite dev server to see if it's running.
 * Results are cached in a static variable per request.
 *
 * @return bool
 */
function codetot_is_vite_dev_mode() {
	static $is_vite_dev_mode = null;

	if ( null !== $is_vite_dev_mode ) {
		return $is_vite_dev_mode;
	}

	if ( ! codetot_is_localhost() ) {
		$is_vite_dev_mode = false;
		return $is_vite_dev_mode;
	}

	$response = wp_remote_get(
		codetot_get_vite_dev_server_url() . '/@vite/client',
		[
			'timeout' => 0.2,
		]
	);

	$is_vite_dev_mode = ! is_wp_error( $response ) && 200 === wp_remote_retrieve_response_code( $response );

	return $is_vite_dev_mode;
}
