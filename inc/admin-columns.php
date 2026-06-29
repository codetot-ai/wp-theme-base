<?php
/**
 * Admin Columns
 *
 * Adds a responsive thumbnail column to the admin post list
 * for all public post types that support post thumbnails.
 *
 * @package codetot
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register thumbnail column for all public post types
 * that support post thumbnails.
 */
function codetot_admin_thumbnail_column() {
	$post_types = get_post_types( [ 'public' => true ], 'names' );

	foreach ( $post_types as $post_type ) {
		if ( ! post_type_supports( $post_type, 'thumbnail' ) ) {
			continue;
		}

		add_filter( "manage_{$post_type}_posts_columns", 'codetot_add_thumbnail_column' );
		add_action( "manage_{$post_type}_posts_custom_column", 'codetot_render_thumbnail_column', 10, 2 );
	}
}
add_action( 'admin_init', 'codetot_admin_thumbnail_column' );

/**
 * Add thumbnail column after the title column.
 *
 * @param array $columns Existing columns.
 * @return array Modified columns.
 */
function codetot_add_thumbnail_column( $columns ) {
	$new_columns = [];

	foreach ( $columns as $key => $value ) {
		$new_columns[ $key ] = $value;

		if ( 'title' === $key ) {
			$new_columns['thumbnail'] = __( 'Thumbnail', 'codetot' );
		}
	}

	if ( ! isset( $new_columns['thumbnail'] ) ) {
		$new_columns['thumbnail'] = __( 'Thumbnail', 'codetot' );
	}

	return $new_columns;
}

/**
 * Render the thumbnail column content.
 *
 * @param string $column_name Column name.
 * @param int    $post_id     Post ID.
 */
function codetot_render_thumbnail_column( $column_name, $post_id ) {
	if ( 'thumbnail' !== $column_name ) {
		return;
	}

	if ( has_post_thumbnail( $post_id ) ) {
		echo get_the_post_thumbnail(
			$post_id,
			'thumbnail',
			[
				'style' => 'width:60px;height:auto;border-radius:4px;',
			]
		);
	} else {
		echo '<span aria-hidden="true">&mdash;</span>';
	}
}
